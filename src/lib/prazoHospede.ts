import type { Tom } from "@/components/painel/tons";

/**
 * Prazo da cobrança ao hóspede.
 *
 * O Airbnb aceita o pedido de reembolso de dano até 14 dias depois do
 * check-out. É prazo final, não data de liberação: até 2026-12-11 o portal
 * dizia "Pode cobrar" só no 14º dia, que é o último, e as cobranças venciam.
 *
 * Regra única do lembrete do painel, do quadro "Cobrança de hóspede" da lista
 * de manutenções e do número do resumo.
 */
export const DIAS_PARA_COBRAR_HOSPEDE = 14;

/** Com este número de dias ou menos até o último dia, o prazo está acabando. */
export const DIAS_PRAZO_ACABANDO = 3;

export type SituacaoPrazoHospede = "acabando" | "no_prazo" | "vencido" | "sem_data";

export interface PrazoHospede {
  situacao: SituacaoPrazoHospede;
  /** Último dia para pedir o reembolso (check-out + 14), "aaaa-mm-dd". */
  ultimoDia: string | null;
  /** Dias até o último dia: 0 = é hoje, negativo = prazo vencido. */
  diasRestantes: number | null;
  /** Texto curto: "Cobrar até 15/12", "Último dia hoje", "Prazo vencido". */
  texto: string;
  tom: Tom;
}

const SEM_DATA: PrazoHospede = {
  situacao: "sem_data",
  ultimoDia: null,
  diasRestantes: null,
  texto: "Sem check-out",
  tom: "neutral",
};

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/**
 * Situação do prazo a partir do check-out (coluna DATE, lida como dia local:
 * `new Date("aaaa-mm-dd")` é meia-noite UTC e no Brasil cai na véspera).
 */
export function prazoHospede(checkout?: string | null, agora: Date = new Date()): PrazoHospede {
  if (!checkout) return SEM_DATA;
  const [ano, mes, dia] = checkout.slice(0, 10).split("-").map(Number);
  const limite = new Date(ano, mes - 1, dia + DIAS_PARA_COBRAR_HOSPEDE);
  if (Number.isNaN(limite.getTime())) return SEM_DATA;

  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const diasRestantes = Math.round((limite.getTime() - hoje.getTime()) / 86_400_000);
  const ultimoDia = `${limite.getFullYear()}-${doisDigitos(limite.getMonth() + 1)}-${doisDigitos(limite.getDate())}`;
  const base = { ultimoDia, diasRestantes };

  if (diasRestantes < 0) return { ...base, situacao: "vencido", texto: "Prazo vencido", tom: "destructive" };
  if (diasRestantes === 0) return { ...base, situacao: "acabando", texto: "Último dia hoje", tom: "destructive" };
  if (diasRestantes === 1) return { ...base, situacao: "acabando", texto: "Cobrar até amanhã", tom: "warning" };

  const acabando = diasRestantes <= DIAS_PRAZO_ACABANDO;
  return {
    ...base,
    situacao: acabando ? "acabando" : "no_prazo",
    texto: `Cobrar até ${doisDigitos(limite.getDate())}/${doisDigitos(limite.getMonth() + 1)}`,
    tom: acabando ? "warning" : "info",
  };
}
