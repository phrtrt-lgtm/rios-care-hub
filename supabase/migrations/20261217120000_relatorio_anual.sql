-- Relatório anual do proprietário, ao vivo (2026-12-17, pedido do gestor).
--
-- Uma chamada devolve o ano inteiro dos imóveis de um titular, reserva por reserva. A página soma e
-- desenha (src/lib/relatorioAnual.ts) e o PDF sai do mesmo cálculo.
--
-- Critério, o mesmo dos relatórios mensais: a reserva inteira entra no mês (e no ano) do CHECK-IN.
--   base = diárias (sem limpeza) - taxa do canal; líquido = base x (1 - comissão da RIOS).
--
-- De onde vem cada mês:
--   - mês com relatório mensal publicado: as reservas e os valores DO RELATÓRIO, sem recalcular. É o
--     número oficial; o anual nunca diverge da soma dos mensais. Se houver dois relatórios do mesmo mês
--     com a mesma reserva, vale o mais novo (aconteceu em março de 2026, CLAUDIO e CLAUDIO2);
--   - o resto: reservas aceitas da Hostex, com a comissão do cadastro do imóvel (senão a do último
--     relatório, senão a do contrato). Passa a valer o relatório assim que ele é publicado.
--   Reserva interna ("Proprietário" / "MANUTENÇÃO") fica fora.
--
-- Troca de dono: o relatório guarda para quem foi emitido (financial_reports.owner_id). Mês emitido para
-- outra conta, e tudo o que veio antes dele, é do titular anterior e não entra no ano do atual.
--
-- Acesso: precisa de sessão. Equipe (admin, agent, maintenance, os mesmos que já leem os relatórios)
-- escolhe o titular ou um imóvel dele; as outras contas recebem só os próprios imóveis e os
-- compartilhados com elas. Não devolve nome nem contato de hóspede, para ninguém: o PDF vai para o
-- contador do proprietário. `conferir` (diferenças entre relatório e Hostex) só vai para a equipe.

create or replace function public.relatorio_anual(
  p_ano integer default null,
  p_property_id uuid default null,
  p_owner_id uuid default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $function$
declare
  v_uid uuid := auth.uid();
  v_equipe boolean;
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_ano integer;
  v_ini date;
  v_fim date;
  v_titular uuid;
  v_ids uuid[];
  v_anos jsonb;
  v_imoveis jsonb;
  v_coleta timestamptz;
begin
  if v_uid is null then
    raise exception 'nao_autenticado' using errcode = '42501';
  end if;
  v_equipe := is_team_member(v_uid);

  if v_equipe then
    v_titular := coalesce(p_owner_id, (select owner_id from properties where id = p_property_id));
    if v_titular is null then
      raise exception 'titular_nao_informado' using errcode = 'P0002';
    end if;
    select array_agg(id) into v_ids from properties where owner_id = v_titular;
  else
    if p_property_id is not null and not has_property_access(v_uid, p_property_id) then
      raise exception 'sem_acesso' using errcode = '42501';
    end if;
    v_titular := v_uid;
    select array_agg(id) into v_ids from properties where has_property_access(v_uid, id);
  end if;
  v_ids := coalesce(v_ids, '{}'::uuid[]);

  v_ano := least(coalesce(p_ano, extract(year from v_hoje)::int), extract(year from v_hoje)::int);
  v_ini := make_date(v_ano, 1, 1);
  v_fim := make_date(v_ano + 1, 1, 1);

  -- Anos com movimento, até o atual: o ano novo abre sozinho em 1º de janeiro.
  select coalesce(jsonb_agg(a order by a desc), '[]'::jsonb) into v_anos
    from (
      select extract(year from v_hoje)::int as a
      union
      select extract(year from f.period_start)::int
        from financial_reports f
       where f.property_id = any(v_ids) and f.status = 'published' and f.archived_at is null and f.period_start is not null
      union
      select extract(year from h.check_in_date)::int
        from hostex_reservations h
       where h.property_id = any(v_ids) and h.status = 'accepted' and h.interna is null
    ) t
   where a <= extract(year from v_hoje)::int;

  with imoveis as (
    select p.id, p.name, p.address, p.cover_photo_url, p.owner_id, p.archived_at,
           coalesce(
             p.default_commission_percentage,
             (select f.commission_percentage from financial_reports f
               where f.property_id = p.id and f.status = 'published' and f.archived_at is null and f.commission_percentage is not null
               order by f.period_start desc nulls last limit 1),
             (select c.commission_percent from contracts c
               where c.property_id = p.id and c.commission_percent is not null order by c.updated_at desc limit 1)
           ) as pct,
           -- primeiro mês do titular atual, quando há relatório emitido para outra conta
           (select (max(date_trunc('month', f.period_start)) + interval '1 month')::date from financial_reports f
             where f.property_id = p.id and f.status = 'published' and f.archived_at is null
               and f.owner_id is not null and f.owner_id <> p.owner_id) as desde
      from properties p
     where p.id = any(v_ids)
  ),
  rel as (
    select f.id, f.property_id, date_trunc('month', f.period_start)::date as mes, f.created_at, f.commission_percentage, f.report_data
      from financial_reports f
      join imoveis i on i.id = f.property_id
     where f.status = 'published' and f.archived_at is null
       and f.period_start >= v_ini and f.period_start < v_fim
       and (i.desde is null or f.period_start >= i.desde)
  ),
  linhas_rel as (
    select distinct on (r.property_id, x.ci, x.co, x.canal)
           r.property_id, r.id as relatorio_id, x.*
      from rel r
      cross join lateral (
        select left(e->>'checkin_date', 10)::date as ci,
               left(e->>'checkout_date', 10)::date as co,
               coalesce(e->>'channel', '') as canal,
               round(coalesce((e->>'reservation_value')::numeric, 0) * 100)::int as diarias,
               round(coalesce((e->>'channel_commission')::numeric, 0) * 100)::int as taxa,
               round(coalesce((e->>'cleaning_fee')::numeric, 0) * 100)::int as limpeza,
               round(coalesce((e->>'base')::numeric, 0) * 100)::int as base,
               round(coalesce((e->>'managementCommission')::numeric, 0) * 100)::int as comissao,
               round(coalesce((e->>'ownerNet')::numeric, 0) * 100)::int as liquido
          from jsonb_array_elements(
                 case when jsonb_typeof(r.report_data->'reservations') = 'array'
                      then r.report_data->'reservations' else '[]'::jsonb end) e
         where e->>'checkin_date' ~ '^\d{4}-\d{2}-\d{2}'
           and e->>'checkout_date' ~ '^\d{4}-\d{2}-\d{2}'
           and coalesce(e->>'status', '') not ilike '%cancel%'
      ) x
     order by r.property_id, x.ci, x.co, x.canal, r.created_at desc
  ),
  hx as (
    select h.property_id, h.reservation_code, h.status, h.check_in_date as ci, h.check_out_date as co,
           lower(coalesce(h.channel_type, '')) as canal,
           substring(h.reservation_code from '^\d+-([A-Z0-9]+)-[a-z0-9]+$') as codigo,
           coalesce(h.total_rate_cents, 0) as total, coalesce(h.total_commission_cents, 0) as taxa,
           coalesce((
             select round(sum((d->>'amount')::numeric) * 100)
               from jsonb_array_elements(
                      case when jsonb_typeof(h.raw->'rates'->'details') = 'array'
                           then h.raw->'rates'->'details' else '[]'::jsonb end) d
              where d->>'type' = 'CLEANING_FEE'
           ), 0)::int as limpeza
      from hostex_reservations h
      join imoveis i on i.id = h.property_id
     where h.interna is null and h.check_out_date > h.check_in_date
       and h.check_in_date >= v_ini - 60 and h.check_in_date < v_fim
       and (i.desde is null or h.check_in_date >= i.desde)
  ),
  vivas as (
    select h.*, greatest(0, greatest(0, h.total - h.limpeza) - h.taxa) as base
      from hx h
     where h.status = 'accepted' and h.ci >= v_ini
       and not exists (
         select 1 from rel r
          where r.property_id = h.property_id and r.mes = date_trunc('month', h.ci)::date
            -- relatório publicado antes de o mês acabar não cobre o que veio depois dele
            and h.ci <= (r.created_at at time zone 'America/Sao_Paulo')::date
       )
       -- e nunca duas vezes a mesma reserva
       and not exists (select 1 from linhas_rel l where l.property_id = h.property_id and l.ci = h.ci and l.co = h.co)
  ),
  reservas as (
    select l.property_id, 'relatorio'::text as fonte, l.ci, l.co,
           coalesce(
             case when l.canal ~ '^HM[A-Z0-9]{8}$' then 'airbnb' when l.canal ~ '^\d{10}$' then 'booking.com' end,
             q.canal
           ) as canal,
           coalesce(case when l.canal ~ '^(HM[A-Z0-9]{8}|\d{10})$' then l.canal end, q.codigo) as codigo,
           l.diarias, l.taxa, l.limpeza, l.base, l.comissao, l.liquido
      from linhas_rel l
      -- relatório antigo não trazia o canal: a Hostex diz qual foi, quando tem a reserva
      left join lateral (
        select h.canal, h.codigo from hx h
         where l.canal = '' and h.property_id = l.property_id and h.ci = l.ci and h.co = l.co and h.status = 'accepted'
         limit 1
      ) q on true
    union all
    select v.property_id, 'hostex', v.ci, v.co, nullif(v.canal, ''), v.codigo,
           greatest(0, v.total - v.limpeza), v.taxa, v.limpeza, v.base,
           case when i.pct is not null then round(v.base * i.pct / 100)::int end,
           case when i.pct is not null then v.base - round(v.base * i.pct / 100)::int end
      from vivas v
      join imoveis i on i.id = v.property_id
  ),
  conferir as (
    select l.property_id, 'no_relatorio_sem_confirmacao'::text as tipo, l.ci, l.co, h.codigo, l.liquido as valor
      from linhas_rel l
      join hx h on h.property_id = l.property_id and h.codigo = l.canal and h.status <> 'accepted'
    union all
    select h.property_id, 'fora_do_relatorio', h.ci, h.co, h.codigo, greatest(0, h.total - h.limpeza - h.taxa)
      from hx h
     where h.status = 'accepted' and h.ci >= v_ini
       and not exists (select 1 from vivas v where v.reservation_code = h.reservation_code)
       and not exists (select 1 from linhas_rel l where l.property_id = h.property_id and l.ci < h.co and l.co > h.ci)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', i.id,
           'nome', i.name,
           'endereco', i.address,
           'capa', i.cover_photo_url,
           'titular', (select pr.name from profiles pr where pr.id = i.owner_id),
           'proprio', i.owner_id = v_titular,
           'arquivado', i.archived_at is not null,
           'comissao_pct', i.pct,
           'titular_desde', case when i.desde > v_ini then i.desde end,
           -- noites de janeiro de quem entrou no fim do ano anterior (só para a ocupação)
           'noites_da_virada', coalesce((
             select sum(least(h.co, v_fim) - v_ini) from hx h where h.status = 'accepted' and h.ci < v_ini and h.co > v_ini), 0),
           'relatorios', coalesce((
             select jsonb_agg(jsonb_build_object('mes', extract(month from r.mes)::int, 'id', r.id, 'publicado_em', r.created_at, 'comissao_pct', r.commission_percentage) order by r.mes, r.created_at)
               from rel r where r.property_id = i.id), '[]'::jsonb),
           'reservas', coalesce((
             select jsonb_agg(jsonb_build_object(
                      'fonte', s.fonte, 'canal', s.canal, 'codigo', s.codigo, 'check_in', s.ci, 'check_out', s.co,
                      'diarias_cents', s.diarias, 'taxa_canal_cents', s.taxa, 'limpeza_cents', s.limpeza,
                      'base_cents', s.base, 'comissao_cents', s.comissao, 'liquido_cents', s.liquido
                    ) order by s.ci, s.co)
               from reservas s where s.property_id = i.id and s.ci >= v_ini and s.ci < v_fim), '[]'::jsonb),
           'conferir', case when v_equipe then coalesce((
             select jsonb_agg(jsonb_build_object('tipo', c.tipo, 'check_in', c.ci, 'check_out', c.co, 'codigo', c.codigo, 'valor_cents', c.valor) order by c.ci)
               from conferir c where c.property_id = i.id), '[]'::jsonb) else '[]'::jsonb end
         ) order by i.name), '[]'::jsonb)
    into v_imoveis
    from imoveis i;

  select max(synced_at) into v_coleta from hostex_reservations;

  return jsonb_build_object(
    'ano', v_ano,
    'hoje', v_hoje,
    'anos', v_anos,
    'titular', (select pr.name from profiles pr where pr.id = v_titular),
    'imoveis', v_imoveis,
    'coletado_em', v_coleta,
    'visao_equipe', v_equipe
  );
end;
$function$;

comment on function public.relatorio_anual(integer, uuid, uuid) is
  'Ano do proprietário por data de check-in: relatórios mensais publicados + reservas da Hostex onde ainda não há relatório.';

revoke all on function public.relatorio_anual(integer, uuid, uuid) from public, anon;
grant execute on function public.relatorio_anual(integer, uuid, uuid) to authenticated, service_role;
