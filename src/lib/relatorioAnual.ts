import { useQuery } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { CANAIS, canalDe, deDia, diaDe, paraDia, type FatiaCanal } from "@/lib/resultadosImovel";

// `relatorio_anual` ainda não está no types.ts; trocar pelo cliente tipado quando o Lovable regenerar.
const db = supabase as unknown as SupabaseClient;

/**
 * Relatório anual do proprietário, ao vivo.
 *
 * Uma chamada (`relatorio_anual`) traz o ano dos imóveis do titular, reserva
 * por reserva; a página e o PDF somam aqui, pelo mesmo cálculo.
 *
 * Critério dos relatórios mensais: a reserva inteira entra no mês do check-in.
 * É diferente da página de Resultados, que divide a reserva pelas noites de
 * cada mês; por isso os valores de um mês podem não ser iguais nas duas.
 *
 * Cada reserva está numa de três situações:
 * - `fechado`: veio do relatório mensal publicado, com os valores dele;
 * - `realizado`: check-in até hoje, num mês ainda sem relatório (Hostex);
 * - `previsto`: confirmada, com check-in de amanhã até 31 de dezembro.
 */

/** O portal tem o ano completo a partir de 2026: antes disso há só reservas soltas. */
const PRIMEIRO_ANO = 2026;

// ===== O que vem do banco =====

export interface ReservaAnual {
  fonte: "relatorio" | "hostex";
  canal: string | null;
  /** Código da reserva no Airbnb ou no Booking. Falta nos relatórios do começo de 2026. */
  codigo: string | null;
  check_in: string;
  check_out: string;
  diarias_cents: number;
  taxa_canal_cents: number;
  limpeza_cents: number;
  base_cents: number;
  /** null quando o imóvel ainda não tem comissão cadastrada */
  comissao_cents: number | null;
  liquido_cents: number | null;
}

export interface ImovelAnual {
  id: string;
  nome: string;
  endereco: string | null;
  capa: string | null;
  titular: string | null;
  /** false = imóvel de outra pessoa, compartilhado com esta conta */
  proprio: boolean;
  arquivado: boolean;
  comissao_pct: number | null;
  /** Preenchido quando o imóvel mudou de dono no meio do ano */
  titular_desde: string | null;
  noites_da_virada: number;
  relatorios: { mes: number; id: string; publicado_em: string; comissao_pct: number | null }[];
  reservas: ReservaAnual[];
  /** Só para a equipe */
  conferir: {
    tipo: "no_relatorio_sem_confirmacao" | "fora_do_relatorio";
    check_in: string;
    check_out: string;
    codigo: string | null;
    valor_cents: number;
  }[];
}

export interface DadosAnuais {
  ano: number;
  /** Hoje em Brasília, "aaaa-mm-dd" */
  hoje: string;
  anos: number[];
  titular: string | null;
  imoveis: ImovelAnual[];
  coletado_em: string | null;
  visao_equipe: boolean;
}

interface Filtro {
  ano?: number;
  imovelId?: string;
  titularId?: string;
}

export function useRelatorioAnual({ ano, imovelId, titularId }: Filtro, ativo = true) {
  return useQuery({
    queryKey: ["relatorio-anual", ano ?? "atual", titularId ?? null, imovelId ?? null],
    enabled: ativo,
    // A Hostex avisa o portal a cada reserva: 2 minutos bastam para parecer ao vivo.
    staleTime: 2 * 60_000,
    queryFn: async (): Promise<DadosAnuais> => {
      const { data, error } = await db.rpc("relatorio_anual", {
        p_ano: ano ?? null,
        p_property_id: imovelId ?? null,
        p_owner_id: titularId ?? null,
      });
      if (error) throw error;
      const dados = data as DadosAnuais;
      return { ...dados, anos: dados.anos.filter((a) => a >= PRIMEIRO_ANO) };
    },
  });
}

// ===== Somas =====

export interface Soma {
  reservas: number;
  noites: number;
  diarias: number;
  taxaCanal: number;
  base: number;
  comissao: number;
  liquido: number;
  limpeza: number;
  /** Reservas sem comissão cadastrada: ficam fora da comissão e do líquido */
  semComissao: number;
}

const zero = (): Soma => ({
  reservas: 0, noites: 0, diarias: 0, taxaCanal: 0, base: 0, comissao: 0, liquido: 0, limpeza: 0, semComissao: 0,
});

function acrescentar(s: Soma, r: LinhaAnual) {
  s.reservas += 1;
  s.noites += r.noites;
  s.diarias += r.diarias_cents;
  s.taxaCanal += r.taxa_canal_cents;
  s.base += r.base_cents;
  s.limpeza += r.limpeza_cents;
  if (r.liquido_cents == null) s.semComissao += 1;
  else {
    s.comissao += r.comissao_cents ?? 0;
    s.liquido += r.liquido_cents;
  }
}

export function juntar(a: Soma, b: Soma): Soma {
  const s = zero();
  for (const k of Object.keys(s) as (keyof Soma)[]) s[k] = a[k] + b[k];
  return s;
}

export type SituacaoReserva = "fechado" | "realizado" | "previsto";

export interface LinhaAnual extends ReservaAnual {
  imovelId: string;
  imovel: string;
  noites: number;
  situacao: SituacaoReserva;
}

/** fechado · em aberto (sem relatório ainda) · previsto · sem movimento */
export type SituacaoMes = "fechado" | "aberto" | "previsto" | "vazio";

export interface MesAnual {
  mes0: number;
  situacao: SituacaoMes;
  fechado: Soma;
  realizado: Soma;
  previsto: Soma;
  /** fechado + realizado */
  ateHoje: Soma;
  /** ateHoje + previsto */
  total: Soma;
  linhas: LinhaAnual[];
  relatorios: { id: string; imovel: string }[];
}

export interface ResumoImovel {
  imovel: ImovelAnual;
  ateHoje: Soma;
  previsto: Soma;
  total: Soma;
}

export interface AnoCalculado {
  ano: number;
  /** Ainda não chegou 31 de dezembro */
  emAndamento: boolean;
  /** O ano acabou e todos os meses com movimento têm relatório publicado */
  completo: boolean;
  meses: MesAnual[];
  fechado: Soma;
  realizado: Soma;
  previsto: Soma;
  ateHoje: Soma;
  total: Soma;
  ocupacao: number | null;
  canais: FatiaCanal[];
  semCanal: { reservas: number; receita: number };
  porImovel: ResumoImovel[];
  linhas: LinhaAnual[];
}

/** Imóveis que aparecem na soma "todos": só os do titular, e arquivado só se teve movimento. */
export function imoveisDoTitular(dados: DadosAnuais): ImovelAnual[] {
  return dados.imoveis.filter((i) => i.proprio && (!i.arquivado || i.reservas.length > 0));
}

export function calcularAno(dados: DadosAnuais, imoveis: ImovelAnual[]): AnoCalculado {
  const { ano } = dados;
  const hoje = paraDia(dados.hoje);
  const inicio = diaDe(ano, 0);
  const fim = diaDe(ano + 1, 0);

  const meses: MesAnual[] = Array.from({ length: 12 }, (_, mes0) => ({
    mes0,
    situacao: "vazio",
    fechado: zero(),
    realizado: zero(),
    previsto: zero(),
    ateHoje: zero(),
    total: zero(),
    linhas: [],
    relatorios: imoveis.flatMap((i) => i.relatorios.filter((r) => r.mes === mes0 + 1).slice(-1).map((r) => ({ id: r.id, imovel: i.nome }))),
  }));

  const linhas: LinhaAnual[] = imoveis
    .flatMap((i) =>
      i.reservas.map((r) => {
        const ci = paraDia(r.check_in);
        return {
          ...r,
          imovelId: i.id,
          imovel: i.nome,
          noites: Math.max(1, paraDia(r.check_out) - ci),
          situacao: (r.fonte === "relatorio" ? "fechado" : ci <= hoje ? "realizado" : "previsto") as SituacaoReserva,
        };
      }),
    )
    .sort((a, b) => a.check_in.localeCompare(b.check_in) || a.imovel.localeCompare(b.imovel, "pt-BR"));

  const fechado = zero();
  const realizado = zero();
  const previsto = zero();
  const balde = { fechado, realizado, previsto };
  const canais = new Map<string, { receita: number; noites: number; reservas: number }>();
  const semCanal = { reservas: 0, receita: 0 };

  for (const l of linhas) {
    const mes = meses[Number(l.check_in.slice(5, 7)) - 1];
    mes.linhas.push(l);
    acrescentar(mes[l.situacao], l);
    acrescentar(balde[l.situacao], l);
    const id = canalDe(l.canal);
    if (!id) {
      semCanal.reservas += 1;
      semCanal.receita += l.diarias_cents;
    } else {
      const c = canais.get(id) ?? { receita: 0, noites: 0, reservas: 0 };
      c.receita += l.diarias_cents;
      c.noites += l.noites;
      c.reservas += 1;
      canais.set(id, c);
    }
  }

  for (const m of meses) {
    m.ateHoje = juntar(m.fechado, m.realizado);
    m.total = juntar(m.ateHoje, m.previsto);
    if (m.total.reservas === 0) m.situacao = "vazio";
    else if (m.realizado.reservas > 0) m.situacao = "aberto";
    else if (m.previsto.reservas > 0) m.situacao = m.fechado.reservas > 0 ? "aberto" : "previsto";
    else m.situacao = "fechado";
  }

  // Ocupação como em "Este ano" nos Resultados: do primeiro dia com reserva até hoje.
  let ocupadas = 0;
  let disponiveis = 0;
  const ate = Math.min(fim, hoje + 1);
  for (const i of imoveis) {
    if (i.reservas.length === 0) continue;
    const desde = i.noites_da_virada > 0 ? inicio : Math.min(...i.reservas.map((r) => paraDia(r.check_in)));
    if (desde >= ate) continue;
    const noites = i.reservas.reduce(
      (s, r) => s + Math.max(0, Math.min(paraDia(r.check_out), ate) - paraDia(r.check_in)),
      i.noites_da_virada,
    );
    ocupadas += Math.min(noites, ate - desde);
    disponiveis += ate - desde;
  }

  const receitaComCanal = [...canais.values()].reduce((s, c) => s + c.receita, 0);
  const ateHoje = juntar(fechado, realizado);
  const emAndamento = hoje < fim;

  return {
    ano,
    emAndamento,
    completo: !emAndamento && realizado.reservas === 0,
    meses,
    fechado,
    realizado,
    previsto,
    ateHoje,
    total: juntar(ateHoje, previsto),
    ocupacao: disponiveis > 0 ? ocupadas / disponiveis : null,
    canais: CANAIS.filter((c) => canais.has(c.id)).map((c) => {
      const v = canais.get(c.id)!;
      return { ...c, ...v, parte: receitaComCanal > 0 ? v.receita / receitaComCanal : 0 };
    }),
    semCanal,
    porImovel: imoveis
      .map((imovel) => {
        const a = zero();
        const p = zero();
        for (const l of linhas) if (l.imovelId === imovel.id) acrescentar(l.situacao === "previsto" ? p : a, l);
        return { imovel, ateHoje: a, previsto: p, total: juntar(a, p) };
      })
      .sort((a, b) => b.total.liquido - a.total.liquido),
    linhas,
  };
}

// ===== Textos comuns à página e ao PDF =====

export const ROTULO_SITUACAO: Record<SituacaoMes, string> = {
  fechado: "Fechado",
  aberto: "Em aberto",
  previsto: "A acontecer",
  vazio: "Sem reservas",
};

/** "17/12/2026" a partir de "2026-12-17", sem passar por fuso. */
export function dataCurta(data: string): string {
  const [a, m, d] = data.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

export function ultimoDiaDoAno(ano: number): string {
  return deDia(diaDe(ano + 1, 0) - 1).toLocaleDateString("pt-BR");
}

/** Comissões aplicadas no ano: "22%" ou "13% e 22%". Lê o que foi cobrado de fato. */
export function comissoesAplicadas(imoveis: ImovelAnual[]): string | null {
  const valores = new Set<number>();
  for (const i of imoveis) {
    for (const r of i.relatorios) if (r.comissao_pct != null) valores.add(Number(r.comissao_pct));
    if (i.comissao_pct != null && i.reservas.some((r) => r.fonte === "hostex")) valores.add(Number(i.comissao_pct));
  }
  if (valores.size === 0) return null;
  return [...valores].sort((a, b) => a - b).map((v) => `${v.toLocaleString("pt-BR")}%`).join(" e ");
}

/** As regras do relatório, em frases. A página e o PDF mostram as mesmas. */
export function notasDoRelatorio(calc: AnoCalculado, imoveis: ImovelAnual[]): string[] {
  const notas = [
    "Cada reserva entra inteira no mês do check-in, como nos relatórios mensais.",
    "Líquido do proprietário = diárias, menos a taxa do canal (Airbnb, Booking), menos a comissão da RIOS.",
    "A taxa de limpeza é paga pelo hóspede à parte e não entra nas diárias nem no líquido.",
    "Mês fechado usa os valores do relatório mensal publicado.",
  ];
  if (calc.realizado.reservas > 0) {
    notas.push("Mês em aberto usa as reservas confirmadas até agora; os valores passam a ser os do relatório mensal quando ele é publicado.");
  }
  if (calc.previsto.reservas > 0) {
    notas.push("Reserva a acontecer ainda pode ser cancelada ou alterada, por isso fica separada do realizado.");
  }
  notas.push("Condomínio, IPTU, manutenções, compras e outras cobranças do imóvel não estão descontados aqui.");
  if (calc.total.semComissao > 0) {
    notas.push(`${calc.total.semComissao} ${calc.total.semComissao === 1 ? "reserva está" : "reservas estão"} sem a comissão cadastrada e fora do líquido.`);
  }
  for (const i of imoveis) {
    if (i.titular_desde) notas.push(`${i.nome}: considera o imóvel a partir de ${dataCurta(i.titular_desde)}, quando passou para o titular atual.`);
  }
  return notas;
}
