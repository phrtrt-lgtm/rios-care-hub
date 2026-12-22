-- Novidades da RIOS: feed de notícias dos proprietários (2026-12-22).
--
-- Pedido do gestor: um feed de notícias dentro do portal, com aviso por
-- e-mail e WhatsApp a cada publicação e espaço para fotos e vídeos.
--
--   novidades               a publicação (texto, mídias, capa, categoria, status)
--   novidades_envios        um registro por proprietário e canal (e-mail, WhatsApp)
--   novidades_leituras      quem leu e quem curtiu
--   novidades_preferencias  por onde cada proprietário quer ser avisado
--   bucket `novidades`      fotos e vídeos (privado; leitura por endereço assinado)
--
-- Quem publica: admin e agent (`novidades_editor`). Quem lê: proprietário e
-- equipe, só o que está publicado. O envio é da function `publicar-novidade`
-- (service role): ninguém grava em `novidades_envios` pelo cliente. Leitura,
-- curtida e preferência entram só pelas funções abaixo.
--
-- Pode rodar de novo: tudo é `if not exists` / `or replace` / `on conflict`.
-- O bucket não é criado aqui (ver a seção 7).

-- ---------------------------------------------------------------------------
-- 1. Quem pode o quê
-- ---------------------------------------------------------------------------

create or replace function public.novidades_editor(p_user uuid)
returns boolean
language sql stable security definer set search_path = public
as $fn$
  select p_user is not null
     and (public.has_role(p_user, 'admin'::public.app_role) or public.has_role(p_user, 'agent'::public.app_role))
$fn$;

create or replace function public.novidades_leitor(p_user uuid)
returns boolean
language sql stable security definer set search_path = public
as $fn$
  select exists (
    select 1 from public.profiles p
    where p.id = p_user and p.role in ('owner', 'admin', 'agent', 'maintenance')
  )
$fn$;

-- ---------------------------------------------------------------------------
-- 2. Tabelas
-- ---------------------------------------------------------------------------

create table if not exists public.novidades (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(btrim(titulo)) between 3 and 140),
  resumo text not null default '' check (char_length(resumo) <= 320),
  corpo text not null default '' check (char_length(corpo) <= 20000),
  categoria text not null default 'novidade'
    check (categoria in ('novidade', 'portal', 'mercado', 'dica', 'bastidores', 'comunicado')),
  -- [{ id, tipo: imagem|video, caminho, largura, altura, poster?, duracao?, legenda? }]
  midias jsonb not null default '[]'::jsonb
    check (jsonb_typeof(midias) = 'array' and jsonb_array_length(midias) <= 12),
  -- caminho, no bucket `novidades`, da imagem de capa (cartão, e-mail, WhatsApp)
  capa text,
  fixada boolean not null default false,
  status text not null default 'rascunho' check (status in ('rascunho', 'publicada', 'arquivada')),
  publicada_em timestamptz,
  autor_id uuid,
  autor_nome text,
  -- trava do envio em andamento; só o servidor mexe
  envio_iniciado_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_novidades_publicadas
  on public.novidades (fixada desc, publicada_em desc) where status = 'publicada';

create table if not exists public.novidades_envios (
  id uuid primary key default gen_random_uuid(),
  novidade_id uuid not null references public.novidades (id) on delete cascade,
  owner_id uuid not null,
  owner_nome text,
  canal text not null check (canal in ('email', 'whatsapp')),
  destino text,
  status text not null default 'pendente'
    check (status in ('pendente', 'enviado', 'falhou', 'sem_destino', 'nao_quer')),
  message_id text,
  erro text,
  tentativas integer not null default 0,
  enviado_em timestamptz,
  created_at timestamptz not null default now(),
  unique (novidade_id, owner_id, canal)
);

create index if not exists idx_novidades_envios_status
  on public.novidades_envios (novidade_id, canal, status);

create table if not exists public.novidades_leituras (
  novidade_id uuid not null references public.novidades (id) on delete cascade,
  user_id uuid not null,
  lida_em timestamptz not null default now(),
  curtiu boolean not null default false,
  curtida_em timestamptz,
  primary key (novidade_id, user_id)
);

create index if not exists idx_novidades_leituras_usuario on public.novidades_leituras (user_id);

-- Sem linha = recebe pelos dois canais.
create table if not exists public.novidades_preferencias (
  user_id uuid primary key,
  email boolean not null default true,
  whatsapp boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

-- ---------------------------------------------------------------------------
-- 3. Autoria, datas e trava: o banco preenche, o cliente não escolhe
-- ---------------------------------------------------------------------------

create or replace function public.novidades_preencher()
returns trigger
language plpgsql security definer set search_path = public
as $fn$
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null then
      new.autor_id := auth.uid();
      new.envio_iniciado_em := null;
    end if;
    if new.autor_id is not null then
      select p.name into new.autor_nome from public.profiles p where p.id = new.autor_id;
    end if;
  else
    if auth.uid() is not null then
      new.autor_id := old.autor_id;
      new.autor_nome := old.autor_nome;
      new.created_at := old.created_at;
      new.envio_iniciado_em := old.envio_iniciado_em;
    end if;
    new.updated_at := now();
  end if;
  new.titulo := btrim(new.titulo);
  if new.status = 'publicada' and new.publicada_em is null then
    new.publicada_em := now();
  elsif new.status = 'rascunho' then
    new.publicada_em := null;
  end if;
  return new;
end
$fn$;

drop trigger if exists trg_novidades_preencher on public.novidades;
create trigger trg_novidades_preencher
  before insert or update on public.novidades
  for each row execute function public.novidades_preencher();

-- ---------------------------------------------------------------------------
-- 4. RLS
-- ---------------------------------------------------------------------------

alter table public.novidades enable row level security;
alter table public.novidades_envios enable row level security;
alter table public.novidades_leituras enable row level security;
alter table public.novidades_preferencias enable row level security;

drop policy if exists "Novidades: publicadas para proprietario e equipe" on public.novidades;
create policy "Novidades: publicadas para proprietario e equipe" on public.novidades
  for select to authenticated
  using (
    public.novidades_editor(auth.uid())
    or (status = 'publicada' and public.novidades_leitor(auth.uid()))
  );

drop policy if exists "Novidades: editor cria" on public.novidades;
create policy "Novidades: editor cria" on public.novidades
  for insert to authenticated with check (public.novidades_editor(auth.uid()));

drop policy if exists "Novidades: editor altera" on public.novidades;
create policy "Novidades: editor altera" on public.novidades
  for update to authenticated
  using (public.novidades_editor(auth.uid())) with check (public.novidades_editor(auth.uid()));

drop policy if exists "Novidades: editor apaga" on public.novidades;
create policy "Novidades: editor apaga" on public.novidades
  for delete to authenticated using (public.novidades_editor(auth.uid()));

drop policy if exists "Novidades envios: editor le" on public.novidades_envios;
create policy "Novidades envios: editor le" on public.novidades_envios
  for select to authenticated using (public.novidades_editor(auth.uid()));

drop policy if exists "Novidades leituras: a propria ou editor" on public.novidades_leituras;
create policy "Novidades leituras: a propria ou editor" on public.novidades_leituras
  for select to authenticated
  using (user_id = auth.uid() or public.novidades_editor(auth.uid()));

drop policy if exists "Novidades preferencias: a propria ou editor" on public.novidades_preferencias;
create policy "Novidades preferencias: a propria ou editor" on public.novidades_preferencias
  for select to authenticated
  using (user_id = auth.uid() or public.novidades_editor(auth.uid()));

revoke all on public.novidades, public.novidades_envios, public.novidades_leituras, public.novidades_preferencias from anon;

-- ---------------------------------------------------------------------------
-- 5. Funções do feed (proprietário e equipe)
-- ---------------------------------------------------------------------------

-- O feed inteiro em uma chamada. Publicação anterior à conta da pessoa já
-- conta como lida: conta nova não nasce com dezenas de "novas".
create or replace function public.novidades_feed(p_limite integer default 60)
returns jsonb
language plpgsql stable security definer set search_path = public
as $fn$
declare
  v_uid uuid := auth.uid();
  v_desde timestamptz;
  v_posts jsonb;
  v_nao_lidas integer;
  v_email boolean;
  v_whatsapp boolean;
begin
  if v_uid is null then
    return jsonb_build_object('erro', 'nao_autenticado');
  end if;
  if not public.novidades_leitor(v_uid) then
    return jsonb_build_object('erro', 'sem_acesso');
  end if;
  select p.created_at into v_desde from public.profiles p where p.id = v_uid;

  select coalesce(jsonb_agg(to_jsonb(x) order by x.fixada desc, x.publicada_em desc), '[]'::jsonb),
         count(*) filter (where not x.lida)
    into v_posts, v_nao_lidas
  from (
    select n.id, n.titulo, n.resumo, n.corpo, n.categoria, n.midias, n.capa, n.fixada,
           n.publicada_em, n.autor_nome,
           (l.user_id is not null or n.publicada_em < v_desde) as lida,
           coalesce(l.curtiu, false) as curtiu,
           (select count(*) from public.novidades_leituras c where c.novidade_id = n.id and c.curtiu)::int as curtidas
    from public.novidades n
    left join public.novidades_leituras l on l.novidade_id = n.id and l.user_id = v_uid
    where n.status = 'publicada'
    order by n.fixada desc, n.publicada_em desc
    limit greatest(1, least(coalesce(p_limite, 60), 200))
  ) x;

  select f.email, f.whatsapp into v_email, v_whatsapp
  from public.novidades_preferencias f where f.user_id = v_uid;

  return jsonb_build_object(
    'posts', v_posts,
    'nao_lidas', coalesce(v_nao_lidas, 0),
    'preferencias', jsonb_build_object('email', coalesce(v_email, true), 'whatsapp', coalesce(v_whatsapp, true)),
    'editor', public.novidades_editor(v_uid)
  );
end
$fn$;

-- Só o número (e o título da mais recente), para o ponto no cabeçalho.
create or replace function public.novidades_nao_lidas()
returns jsonb
language plpgsql stable security definer set search_path = public
as $fn$
declare
  v_uid uuid := auth.uid();
  v_desde timestamptz;
  v_total integer;
  v_id uuid;
  v_titulo text;
begin
  if v_uid is null or not public.novidades_leitor(v_uid) then
    return jsonb_build_object('total', 0);
  end if;
  select p.created_at into v_desde from public.profiles p where p.id = v_uid;

  with pendentes as (
    select n.id, n.titulo, n.publicada_em
    from public.novidades n
    where n.status = 'publicada'
      and n.publicada_em >= v_desde
      and not exists (
        select 1 from public.novidades_leituras l where l.novidade_id = n.id and l.user_id = v_uid
      )
  )
  select count(*)::int,
         (array_agg(pe.id order by pe.publicada_em desc))[1],
         (array_agg(pe.titulo order by pe.publicada_em desc))[1]
    into v_total, v_id, v_titulo
  from pendentes pe;

  return jsonb_build_object('total', coalesce(v_total, 0), 'ultima_id', v_id, 'ultima_titulo', v_titulo);
end
$fn$;

create or replace function public.novidades_marcar_lidas(p_ids uuid[])
returns integer
language plpgsql security definer set search_path = public
as $fn$
declare
  v_uid uuid := auth.uid();
  v_n integer := 0;
begin
  if v_uid is null or p_ids is null or not public.novidades_leitor(v_uid) then
    return 0;
  end if;
  insert into public.novidades_leituras (novidade_id, user_id)
  select n.id, v_uid
  from public.novidades n
  where n.id = any (p_ids[1:100]) and n.status = 'publicada'
  on conflict (novidade_id, user_id) do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end
$fn$;

-- Curtir (ou tirar a curtida). Devolve o total de curtidas da publicação.
create or replace function public.novidade_curtir(p_id uuid, p_curtir boolean default true)
returns integer
language plpgsql security definer set search_path = public
as $fn$
declare
  v_uid uuid := auth.uid();
  v_curtir boolean := coalesce(p_curtir, true);
begin
  if v_uid is null or not public.novidades_leitor(v_uid) then
    raise exception 'Sem acesso às novidades.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.novidades n where n.id = p_id and n.status = 'publicada') then
    raise exception 'Novidade não encontrada.' using errcode = 'P0002';
  end if;
  insert into public.novidades_leituras (novidade_id, user_id, curtiu, curtida_em)
  values (p_id, v_uid, v_curtir, case when v_curtir then now() end)
  on conflict (novidade_id, user_id)
  do update set curtiu = excluded.curtiu, curtida_em = excluded.curtida_em;
  return (select count(*) from public.novidades_leituras l where l.novidade_id = p_id and l.curtiu)::int;
end
$fn$;

-- O proprietário escolhe os próprios canais; admin e agent podem gravar por
-- ele (quando pede por telefone para não receber, por exemplo).
create or replace function public.novidades_salvar_preferencias(
  p_email boolean,
  p_whatsapp boolean,
  p_user_id uuid default null
)
returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_uid uuid := auth.uid();
  v_alvo uuid;
begin
  if v_uid is null then
    raise exception 'Não autenticado.' using errcode = '42501';
  end if;
  v_alvo := coalesce(p_user_id, v_uid);
  if v_alvo <> v_uid and not public.novidades_editor(v_uid) then
    raise exception 'Sem permissão.' using errcode = '42501';
  end if;
  insert into public.novidades_preferencias (user_id, email, whatsapp, updated_at, updated_by)
  values (v_alvo, coalesce(p_email, true), coalesce(p_whatsapp, true), now(), v_uid)
  on conflict (user_id)
  do update set email = excluded.email, whatsapp = excluded.whatsapp, updated_at = now(), updated_by = v_uid;
  return jsonb_build_object('email', coalesce(p_email, true), 'whatsapp', coalesce(p_whatsapp, true));
end
$fn$;

-- ---------------------------------------------------------------------------
-- 6. Funções da equipe e do envio
-- ---------------------------------------------------------------------------

-- Quem recebe os avisos: proprietário aprovado, fora os de acesso só à
-- curadoria. E-mail e telefone saem nulos quando não servem para envio. É a
-- regra única: a tela mostra a contagem por aqui e a function envia por aqui.
create or replace function public.novidades_destinatarios()
returns table (owner_id uuid, nome text, email text, telefone text, quer_email boolean, quer_whatsapp boolean)
language plpgsql stable security definer set search_path = public
as $fn$
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' and not public.novidades_editor(auth.uid()) then
    raise exception 'Sem permissão.' using errcode = '42501';
  end if;
  return query
  select p.id,
         p.name::text,
         case when btrim(coalesce(p.email, '')) ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
              then lower(btrim(p.email)) end,
         case when length(regexp_replace(coalesce(p.phone, ''), '[^0-9]', '', 'g')) between 10 and 13
              then regexp_replace(p.phone, '[^0-9]', '', 'g') end,
         coalesce(f.email, true),
         coalesce(f.whatsapp, true)
  from public.profiles p
  left join public.novidades_preferencias f on f.user_id = p.id
  where p.role = 'owner'
    and p.status = 'approved'
    and coalesce(p.curation_only, false) = false
  order by p.name;
end
$fn$;

-- Tudo o que a tela da equipe lista, com os números de cada publicação.
create or replace function public.novidades_painel()
returns jsonb
language plpgsql stable security definer set search_path = public
as $fn$
declare
  v_posts jsonb;
  v_donos integer;
begin
  if not public.novidades_editor(auth.uid()) then
    return jsonb_build_object('erro', 'sem_acesso');
  end if;

  select count(*)::int into v_donos
  from public.profiles p
  where p.role = 'owner' and p.status = 'approved' and coalesce(p.curation_only, false) = false;

  select coalesce(jsonb_agg(to_jsonb(x) order by x.ordem desc), '[]'::jsonb) into v_posts
  from (
    select n.id, n.titulo, n.resumo, n.corpo, n.categoria, n.midias, n.capa, n.fixada, n.status,
           n.publicada_em, n.autor_nome, n.envio_iniciado_em, n.created_at, n.updated_at,
           coalesce(n.publicada_em, n.updated_at) as ordem,
           (select count(*) from public.novidades_leituras l
              join public.profiles p on p.id = l.user_id and p.role = 'owner'
             where l.novidade_id = n.id)::int as leituras,
           (select count(*) from public.novidades_leituras l
             where l.novidade_id = n.id and l.curtiu)::int as curtidas,
           (select coalesce(jsonb_object_agg(s.chave, s.total), '{}'::jsonb)
              from (select e.canal || ':' || e.status as chave, count(*)::int as total
                      from public.novidades_envios e
                     where e.novidade_id = n.id
                     group by 1) s) as envios
    from public.novidades n
  ) x;

  return jsonb_build_object('posts', v_posts, 'proprietarios', v_donos);
end
$fn$;

revoke all on function public.novidades_editor(uuid) from public, anon;
revoke all on function public.novidades_leitor(uuid) from public, anon;
revoke all on function public.novidades_feed(integer) from public, anon;
revoke all on function public.novidades_nao_lidas() from public, anon;
revoke all on function public.novidades_marcar_lidas(uuid[]) from public, anon;
revoke all on function public.novidade_curtir(uuid, boolean) from public, anon;
revoke all on function public.novidades_salvar_preferencias(boolean, boolean, uuid) from public, anon;
revoke all on function public.novidades_destinatarios() from public, anon;
revoke all on function public.novidades_painel() from public, anon;

grant execute on function public.novidades_editor(uuid) to authenticated, service_role;
grant execute on function public.novidades_leitor(uuid) to authenticated, service_role;
grant execute on function public.novidades_feed(integer) to authenticated;
grant execute on function public.novidades_nao_lidas() to authenticated;
grant execute on function public.novidades_marcar_lidas(uuid[]) to authenticated;
grant execute on function public.novidade_curtir(uuid, boolean) to authenticated;
grant execute on function public.novidades_salvar_preferencias(boolean, boolean, uuid) to authenticated;
grant execute on function public.novidades_destinatarios() to authenticated, service_role;
grant execute on function public.novidades_painel() to authenticated;

-- ---------------------------------------------------------------------------
-- 7. Arquivos: bucket `novidades`
-- ---------------------------------------------------------------------------
-- O bucket é PRIVADO e não é criado por esta migration: o workspace do
-- Lovable bloqueia bucket público, e a ferramenta de migration recusa qualquer
-- SQL que escreva na tabela de buckets do Storage. Ele é criado pela
-- ferramenta de Storage do Lovable, com:
--   nome `novidades` · privado · até 200 MB por arquivo
--   tipos image/jpeg, image/png, image/webp, video/mp4, video/webm, video/quicktime
--
-- Leitura só por endereço assinado. O portal assina para quem pode ler a
-- publicação (a regra abaixo); a function `publicar-novidade` assina a capa
-- que vai no e-mail e no WhatsApp. O endereço assinado atende pedido de
-- trecho, que o iPhone exige para tocar vídeo.
--
-- A pasta de cada arquivo é o id da publicação: `<id>/<arquivo>`.

-- Quem pode ler um arquivo: o editor, todos; o leitor (proprietário e equipe),
-- os das publicações publicadas. Rascunho e arquivada ficam só com o editor.
create or replace function public.novidades_pode_ver_arquivo(p_nome text, p_user uuid)
returns boolean
language sql stable security definer set search_path = public
as $fn$
  select public.novidades_editor(p_user)
      or (
        public.novidades_leitor(p_user)
        and exists (
          select 1 from public.novidades n
          where n.status = 'publicada'
            and n.id::text = split_part(p_nome, '/', 1)
        )
      )
$fn$;

-- A regra abaixo é avaliada em toda leitura de arquivo feita por conta logada,
-- de qualquer bucket: a permissão de executar tem que existir antes dela.
revoke all on function public.novidades_pode_ver_arquivo(text, uuid) from public, anon;
grant execute on function public.novidades_pode_ver_arquivo(text, uuid) to authenticated, service_role;

drop policy if exists "Novidades: quem le a publicacao ve os arquivos" on storage.objects;
create policy "Novidades: quem le a publicacao ve os arquivos" on storage.objects
  for select to authenticated
  using (bucket_id = 'novidades' and public.novidades_pode_ver_arquivo(name, auth.uid()));

drop policy if exists "Novidades: editor envia arquivos" on storage.objects;
create policy "Novidades: editor envia arquivos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'novidades' and public.novidades_editor(auth.uid()));

drop policy if exists "Novidades: editor troca arquivos" on storage.objects;
create policy "Novidades: editor troca arquivos" on storage.objects
  for update to authenticated
  using (bucket_id = 'novidades' and public.novidades_editor(auth.uid()))
  with check (bucket_id = 'novidades' and public.novidades_editor(auth.uid()));

drop policy if exists "Novidades: editor apaga arquivos" on storage.objects;
create policy "Novidades: editor apaga arquivos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'novidades' and public.novidades_editor(auth.uid()));

-- ---------------------------------------------------------------------------
-- 8. Modelo do e-mail (editável em /configuracao-email)
-- ---------------------------------------------------------------------------

insert into public.email_templates (key, name, subject, body_html, description, available_variables)
values (
  'novidade_publicada',
  'Novidade publicada',
  'Novidade da RIOS: {{titulo}}',
  $html$<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>{{titulo}}</title>
<style>
.preheader{display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;mso-hide:all}
@media (max-width:640px){.card{border-radius:0!important}.pad{padding:22px 20px!important}.titulo{font-size:22px!important;line-height:28px!important}}
@media (prefers-color-scheme:dark){.bg{background:#0b1622!important}.card{background:#12202f!important}.texto{color:#dbe4ee!important}.titulo{color:#ffffff!important}.fraco{color:#93a4b7!important}}
</style>
</head>
<body style="margin:0;padding:0;background:#f5f7fb;">
<div class="preheader">{{resumo}}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="bg" style="background:#f5f7fb;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="640" cellpadding="0" cellspacing="0" class="card" style="width:100%;max-width:640px;background:#ffffff;border-radius:12px;overflow:hidden;">
<tr><td style="background:#0f3150;padding:18px 28px;font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:bold;color:#ffffff;">Rios &bull; Novidades</td></tr>
{{#if capa_url}}<tr><td><a href="{{link}}"><img src="{{capa_url}}" width="640" alt="" style="display:block;width:100%;max-width:640px;height:auto;border:0;"></a></td></tr>{{/if}}
<tr><td class="pad" style="padding:28px;font-family:Arial,Helvetica,sans-serif;">
<p style="margin:0 0 10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:bold;color:#d36b4d;">{{categoria}}</p>
<h1 class="titulo" style="margin:0 0 14px;font-size:24px;line-height:30px;color:#0f3150;">{{titulo}}</h1>
<p class="texto" style="margin:0 0 8px;font-size:15px;line-height:22px;color:#11243a;">Olá, {{owner_first_name}}.</p>
<p class="texto" style="margin:0 0 22px;font-size:15px;line-height:22px;color:#11243a;">{{resumo}}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:10px;background:#d36b4d;">
<a href="{{link}}" style="display:inline-block;padding:12px 18px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:10px;">{{rotulo_botao}}</a>
</td></tr></table>
</td></tr>
<tr><td class="fraco" style="padding:18px 28px 24px;border-top:1px solid #e6ebf2;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#6b7a8c;">
Você recebe este e-mail porque é proprietário com a RIOS Hospedagens. Para escolher por onde quer ser avisado das novidades, <a href="{{preferencias_url}}" style="color:#6b7a8c;">abra as preferências no portal</a>.
</td></tr>
</table>
</td></tr></table>
</body>
</html>$html$,
  'E-mail enviado aos proprietários a cada publicação no feed de Novidades (/novidades).',
  '["owner_first_name", "titulo", "resumo", "categoria", "capa_url", "link", "rotulo_botao", "preferencias_url"]'::jsonb
)
on conflict (key) do nothing;
