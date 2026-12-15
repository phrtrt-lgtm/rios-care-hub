import type { Tom } from "@/components/painel/tons";

/**
 * Vocabulário único de status, prioridade e tipo de chamado.
 *
 * Os valores vêm do enum do banco (`types.ts`): status tem 6, prioridade tem
 * 2 e tipo tem 9. Antes cada tela tinha o próprio mapa, com rótulos e cores
 * diferentes e com valores que não existem (`baixa`, `alta`, `reclamacao`).
 * Quem precisa mostrar um status usa `EtiquetaStatusTicket` (em
 * `src/components/tickets/EtiquetasTicket.tsx`), que lê daqui.
 */

export type StatusTicket = "novo" | "em_analise" | "aguardando_info" | "em_execucao" | "concluido" | "cancelado";
export type PrioridadeTicket = "normal" | "urgente";
export type TipoTicket =
  | "duvida"
  | "manutencao"
  | "cobranca"
  | "bloqueio_data"
  | "financeiro"
  | "outros"
  | "informacao"
  | "conversar_hospedes"
  | "melhorias_compras";

export interface MetaStatus {
  rotulo: string;
  tom: Tom;
  /** Ainda em andamento (aparece nas listas de "abertos"). */
  aberto: boolean;
}

/**
 * Natureza de um item de manutenção (`tickets.natureza`, desde 2026-10-28):
 * serviço da equipe de manutenção ou compra feita pela gestão. A compra vira
 * cobrança ao proprietário como qualquer manutenção, mas fica fora da lista
 * de manutenções da equipe (só em /novos-imoveis e no painel do dono).
 */
export type NaturezaItem = "manutencao" | "compra";

export const NATUREZA_ITEM: Record<NaturezaItem, { rotulo: string; tom: Tom; descricao: string }> = {
  manutencao: { rotulo: "Manutenção", tom: "info", descricao: "Serviço da equipe de manutenção: aparece na lista de manutenções." },
  compra: {
    rotulo: "Compra",
    tom: "primary",
    descricao: "Item que a gestão compra e cobra do proprietário: fica só em Novos imóveis, fora da lista de manutenções.",
  },
};

export const naturezaDe = (valor: unknown): NaturezaItem => (valor === "compra" ? "compra" : "manutencao");

/**
 * Pedido de manutenção aberto pelo proprietário (pelo "Novo chamado"), que a
 * equipe ainda não assumiu. Desde 2026-12-11 (pedido do gestor: "embola
 * muito") ele fica fora das listas de manutenção da equipe e aparece em
 * Chamados, como os outros chamados do proprietário.
 *
 * Volta a ser item da lista de manutenções quando a equipe assume:
 * - pelo botão "Levar para a lista de manutenções" do chamado, que grava
 *   `kind = "maintenance"`; ou
 * - sozinho, quando a equipe lança um valor ou agenda o serviço (senão um
 *   pedido concluído com valor a cobrar ficaria sem lista nenhuma).
 *
 * "Aberto pelo proprietário" é o papel de quem criou, e não
 * `created_by = owner_id`: imóvel registrado na conta de um admin daria falso
 * positivo. Papel que a consulta não conseguiu ler conta como equipe, para o
 * item nunca sumir das duas listas.
 *
 * Toda consulta que usa esta regra precisa selecionar estes campos; o trecho
 * do criador é `criador:profiles!tickets_created_by_fkey(role)`.
 */
export interface OrigemTicket {
  ticket_type: string | null;
  kind: string | null;
  charge_draft_amount_cents: number | null;
  scheduled_at: string | null;
  criador: { role: string | null } | null;
}

const PAPEIS_DE_PROPRIETARIO = ["owner", "pending_owner"];

export function ehPedidoDoProprietario(t: OrigemTicket): boolean {
  if (t.ticket_type !== "manutencao" || t.kind === "maintenance") return false;
  if (!PAPEIS_DE_PROPRIETARIO.includes(t.criador?.role ?? "")) return false;
  return !((t.charge_draft_amount_cents ?? 0) > 0) && !t.scheduled_at;
}

/**
 * O que entra nas listas de Chamados da equipe: tudo que não é manutenção,
 * mais os pedidos de manutenção do proprietário ainda não assumidos.
 */
export const entraEmChamados = (t: OrigemTicket): boolean =>
  t.ticket_type !== "manutencao" || ehPedidoDoProprietario(t);

/**
 * Filtro do banco para as listas de Chamados (`.or(...)`): traz os que não
 * são manutenção e as manutenções que podem ser pedido do proprietário (fora
 * do fluxo da equipe e não arquivadas). Quem decide é `entraEmChamados`.
 */
export const FILTRO_CHAMADOS_EQUIPE = "ticket_type.neq.manutencao,and(kind.neq.maintenance,archived_at.is.null)";

export const STATUS_TICKET: Record<StatusTicket, MetaStatus> = {
  novo: { rotulo: "Novo", tom: "info", aberto: true },
  em_analise: { rotulo: "Em análise", tom: "warning", aberto: true },
  aguardando_info: { rotulo: "Aguardando info", tom: "secondary", aberto: true },
  em_execucao: { rotulo: "Em execução", tom: "primary", aberto: true },
  concluido: { rotulo: "Concluído", tom: "success", aberto: false },
  cancelado: { rotulo: "Cancelado", tom: "neutral", aberto: false },
};

/** Ordem em que os status aparecem em filtros e quadros. */
export const ORDEM_STATUS_TICKET: StatusTicket[] = [
  "novo",
  "em_analise",
  "aguardando_info",
  "em_execucao",
  "concluido",
  "cancelado",
];

export const STATUS_TICKET_ABERTOS = ORDEM_STATUS_TICKET.filter((s) => STATUS_TICKET[s].aberto);

export const PRIORIDADE_TICKET: Record<PrioridadeTicket, { rotulo: string; tom: Tom }> = {
  normal: { rotulo: "Normal", tom: "neutral" },
  urgente: { rotulo: "Urgente", tom: "destructive" },
};

export const TIPO_TICKET: Record<TipoTicket, { rotulo: string }> = {
  duvida: { rotulo: "Dúvida" },
  manutencao: { rotulo: "Manutenção" },
  cobranca: { rotulo: "Cobrança" },
  bloqueio_data: { rotulo: "Bloqueio de data" },
  financeiro: { rotulo: "Financeiro" },
  informacao: { rotulo: "Informação" },
  conversar_hospedes: { rotulo: "Conversar com hóspedes" },
  melhorias_compras: { rotulo: "Melhorias e compras" },
  outros: { rotulo: "Outros" },
};

export const ORDEM_TIPO_TICKET = Object.keys(TIPO_TICKET) as TipoTicket[];

/** Rótulo seguro para qualquer valor, inclusive os que não estão no enum. */
export const rotuloStatusTicket = (status: string | null | undefined) =>
  STATUS_TICKET[status as StatusTicket]?.rotulo ?? status ?? "—";

export const rotuloTipoTicket = (tipo: string | null | undefined) =>
  TIPO_TICKET[tipo as TipoTicket]?.rotulo ?? tipo ?? "—";

export const rotuloPrioridadeTicket = (prioridade: string | null | undefined) =>
  PRIORIDADE_TICKET[prioridade as PrioridadeTicket]?.rotulo ?? prioridade ?? "—";

export const ticketAberto = (status: string | null | undefined) => STATUS_TICKET[status as StatusTicket]?.aberto ?? true;
