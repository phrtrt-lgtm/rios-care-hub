import { useQuery } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { calcularReserva, liquidoEstimado, paraDia, hojeDia, type ReservaResultado } from "@/lib/resultadosImovel";

// `hostex_reservations.interna` ainda não está no types.ts gerado.
const db = supabase as unknown as SupabaseClient;

/**
 * Previsão de débito em reserva: as próximas estadias de cada proprietário e
 * quanto delas é dele, para a equipe saber quando e quanto da dívida dá para
 * colher.
 *
 * Fonte: o cache da Hostex no banco (`hostex_reservations`), o mesmo que a
 * página de resultados lê. Ele é atualizado pelo webhook da Hostex a cada
 * reserva criada ou alterada e pela coleta a cada 6 h, então a tela não chama
 * a Hostex.
 *
 * Valores com a mesma conta dos resultados (`calcularReserva` +
 * `liquidoEstimado`): diárias = total − limpeza; base = diárias − taxa do
 * canal; parte do proprietário = base × (1 − comissão). A comissão é
 * `properties.default_commission_percentage`, senão a do contrato mais recente
 * (igual a `resultados_imovel`). É estimativa: o oficial é o relatório.
 */

export interface ReservaPrevista {
  codigo: string;
  propertyId: string;
  imovel: string;
  canal: string | null;
  /** "aaaa-mm-dd" */
  checkIn: string;
  checkOut: string;
  noites: number;
  /** Diárias − taxa do canal, em centavos (o "bruto" da calculadora de débito). */
  baseCents: number;
  comissaoPct: number | null;
  /** Parte do proprietário estimada, em centavos; null sem comissão cadastrada. */
  parteProprietarioCents: number | null;
}

export interface PlanoColeta {
  /** Todas as reservas à frente, por ordem de check-in. */
  reservas: ReservaPrevista[];
  proxima: ReservaPrevista | null;
  /** Reservas, na ordem, que bastam para cobrir a dívida (ou todas, se não bastam). */
  usadas: ReservaPrevista[];
  /** Quanto as reservas à frente cobrem da dívida (teto: a parte do proprietário de cada uma). */
  cobertoCents: number;
  /** Dívida que nenhuma reserva à frente cobre. */
  descobertoCents: number;
  /** Check-in da reserva que fecha a dívida; null se não fecha. */
  quitaEm: string | null;
}

interface LinhaReserva {
  reservation_code: string;
  property_id: string;
  channel_type: string | null;
  check_in_date: string;
  check_out_date: string;
  total_rate_cents: number | null;
  total_commission_cents: number | null;
  detalhes: Array<{ type?: string; amount?: number | string }> | null;
}

/** "aaaa-mm-dd" de hoje em Brasília. */
function hojeEmBrasilia(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
}

function limpezaCents(detalhes: LinhaReserva["detalhes"]): number {
  if (!Array.isArray(detalhes)) return 0;
  const reais = detalhes
    .filter((d) => d?.type === "CLEANING_FEE")
    .reduce((s, d) => s + (Number(d.amount) || 0), 0);
  return Math.round(reais * 100);
}

/**
 * Próximas reservas aceitas (check-in de hoje em diante) agrupadas por
 * proprietário do imóvel. Reserva interna ("Proprietário" / "MANUTENÇÃO") fica
 * fora: não gera repasse.
 */
export function useProximasReservasPorProprietario(ativo = true) {
  return useQuery({
    queryKey: ["previsao-debito", "proximas-reservas"],
    enabled: ativo,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<Map<string, ReservaPrevista[]>> => {
      const hoje = hojeEmBrasilia();
      const [imoveisR, contratosR, reservasR] = await Promise.all([
        db.from("properties").select("id, name, owner_id, default_commission_percentage"),
        db.from("contracts").select("property_id, commission_percent, updated_at")
          .not("commission_percent", "is", null)
          .order("updated_at", { ascending: false }),
        db.from("hostex_reservations")
          .select("reservation_code, property_id, channel_type, check_in_date, check_out_date, total_rate_cents, total_commission_cents, detalhes:raw->rates->details")
          .eq("status", "accepted")
          .is("interna", null)
          .not("property_id", "is", null)
          .gte("check_in_date", hoje)
          .order("check_in_date", { ascending: true })
          .limit(2000),
      ]);
      if (imoveisR.error) throw imoveisR.error;
      if (contratosR.error) throw contratosR.error;
      if (reservasR.error) throw reservasR.error;

      // Contrato mais recente por imóvel (a lista já vem do mais novo para o mais velho).
      const pctContrato = new Map<string, number>();
      for (const c of (contratosR.data ?? []) as { property_id: string | null; commission_percent: number }[]) {
        if (c.property_id && !pctContrato.has(c.property_id)) pctContrato.set(c.property_id, Number(c.commission_percent));
      }
      const imoveis = new Map<string, { nome: string; dono: string; pct: number | null }>();
      for (const p of (imoveisR.data ?? []) as { id: string; name: string; owner_id: string; default_commission_percentage: number | null }[]) {
        const pct = p.default_commission_percentage ?? pctContrato.get(p.id) ?? null;
        imoveis.set(p.id, { nome: p.name, dono: p.owner_id, pct: pct == null ? null : Number(pct) });
      }

      const porDono = new Map<string, ReservaPrevista[]>();
      for (const r of (reservasR.data ?? []) as LinhaReserva[]) {
        const imovel = imoveis.get(r.property_id);
        if (!imovel?.dono || r.check_out_date <= r.check_in_date) continue;
        const base: ReservaResultado = {
          id: r.reservation_code,
          fonte: "hostex",
          canal: (r.channel_type || "").toLowerCase() || null,
          check_in: r.check_in_date,
          check_out: r.check_out_date,
          hospedes: null,
          situacao: null,
          reservado_em: null,
          total_cents: r.total_rate_cents ?? 0,
          taxa_canal_cents: r.total_commission_cents ?? 0,
          limpeza_cents: limpezaCents(r.detalhes),
          origem: null,
          hospede: null,
        };
        const calc = calcularReserva(base);
        const liquido = liquidoEstimado(calc.base, imovel.pct);
        const lista = porDono.get(imovel.dono) ?? [];
        lista.push({
          codigo: r.reservation_code,
          propertyId: r.property_id,
          imovel: imovel.nome,
          canal: base.canal,
          checkIn: r.check_in_date,
          checkOut: r.check_out_date,
          noites: calc.noites,
          baseCents: Math.round(calc.base),
          comissaoPct: imovel.pct,
          parteProprietarioCents: liquido == null ? null : Math.round(liquido),
        });
        porDono.set(imovel.dono, lista);
      }
      return porDono;
    },
  });
}

/**
 * Percorre as reservas por ordem de check-in e diz até onde elas cobrem a
 * dívida. O teto de cada reserva é a parte do proprietário nela: o débito não
 * pode tirar mais do que ele receberia.
 */
export function planoDeColeta(dividaCents: number, reservas: ReservaPrevista[] | undefined): PlanoColeta {
  const lista = reservas ?? [];
  const usadas: ReservaPrevista[] = [];
  let falta = Math.max(0, dividaCents);
  let quitaEm: string | null = null;
  for (const r of lista) {
    if (falta <= 0) break;
    const parte = r.parteProprietarioCents ?? 0;
    if (parte <= 0) continue;
    usadas.push(r);
    falta -= Math.min(parte, falta);
    if (falta <= 0) quitaEm = r.checkIn;
  }
  return {
    reservas: lista,
    proxima: lista[0] ?? null,
    usadas,
    cobertoCents: Math.max(0, dividaCents) - falta,
    descobertoCents: falta,
    quitaEm,
  };
}

/** Quanto da dívida entra até `dias` daqui (pela data de check-in de cada reserva usada). */
export function coletaAte(plano: PlanoColeta, dividaCents: number, dias: number): number {
  const limite = hojeDia() + dias;
  let falta = Math.max(0, dividaCents);
  let colhido = 0;
  for (const r of plano.usadas) {
    if (paraDia(r.checkIn) > limite) break;
    const parte = Math.min(r.parteProprietarioCents ?? 0, falta);
    colhido += parte;
    falta -= parte;
  }
  return colhido;
}

/** Dias de hoje até o check-in. */
export function diasAte(checkIn: string): number {
  return paraDia(checkIn) - hojeDia();
}

/** "hoje", "amanhã", "em 12 dias". */
export function quandoChega(checkIn: string): string {
  const d = diasAte(checkIn);
  if (d <= 0) return "hoje";
  if (d === 1) return "amanhã";
  return `em ${d} dias`;
}
