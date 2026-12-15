import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { prazoHospede, type SituacaoPrazoHospede } from "@/lib/prazoHospede";

export interface GuestChargeItem {
  /** id do ticket de manutenção */
  id: string;
  /** id da cobrança já gerada para o ticket, se houver */
  charge_id: string | null;
  subject: string;
  property_name: string;
  guest_checkout_date: string | null;
  /** Status da cobrança já gerada (null se não há). Só rascunho deixa editar o valor. */
  charge_status: string | null;
  /** Valor a cobrar do hóspede: o da cobrança gerada ou o rascunho do ticket. */
  amount_cents: number | null;
  /** Manutenção já feita (ticket concluído; saiu da lista de manutenções). */
  feita: boolean;
  attachments_count: number;
  /** Último dia para pedir o reembolso ao hóspede (check-out + 14), "aaaa-mm-dd". */
  cobrar_ate: string | null;
  /** Dias até o último dia: 0 = é hoje, negativo = prazo vencido; null sem check-out. */
  dias_restantes: number | null;
  grupo: SituacaoPrazoHospede;
}

const STATUS_ENCERRADOS = new Set([
  "pago_antecipado",
  "pago_no_vencimento",
  "pago_com_atraso",
  "arquivado",
  "cancelled",
  "debited",
]);

/**
 * Manutenções cujo custo é do hóspede e que ainda precisam ser cobradas.
 *
 * O Airbnb aceita o pedido até 14 dias depois do check-out: é prazo final
 * (`src/lib/prazoHospede.ts`). Quatro grupos:
 * - acabando: faltam 3 dias ou menos, ou é o último dia;
 * - no_prazo: dentro dos 14 dias, com folga;
 * - vencido: os 14 dias passaram;
 * - sem_data: ninguém informou o check-out — antes eram descartadas em silêncio
 *   e nunca apareciam no painel; agora aparecem para alguém preencher.
 *
 * Usa React Query com chave fixa: o resumo do topo e o lembrete compartilham
 * a mesma busca.
 */
export function useGuestCharges() {
  return useQuery({
    queryKey: ["painel", "guest-charges"],
    staleTime: 60_000,
    queryFn: async (): Promise<GuestChargeItem[]> => {
      const { data: tickets, error } = await supabase
        .from("tickets")
        .select(
          "id, subject, status, guest_checkout_date, charge_draft_amount_cents, ticket_attachments(count), properties!tickets_property_id_fkey(name)",
        )
        .eq("ticket_type", "manutencao")
        .eq("cost_responsible", "guest")
        .is("guest_charge_dismissed_at", null)
        .in("status", ["novo", "em_analise", "aguardando_info", "em_execucao", "concluido"]);
      if (error) throw error;

      const ids = (tickets || []).map((t) => t.id);
      const cobrancaPorTicket = new Map<string, { id: string; status: string | null; amount_cents: number | null }>();
      if (ids.length > 0) {
        const { data: charges } = await supabase
          .from("charges")
          .select("id, ticket_id, status, amount_cents, created_at")
          .in("ticket_id", ids)
          .order("created_at", { ascending: true });
        // Ordenado por criação: a mais recente sobrescreve as anteriores.
        (charges || []).forEach((c) => {
          if (c.ticket_id) cobrancaPorTicket.set(c.ticket_id, { id: c.id, status: c.status, amount_cents: c.amount_cents });
        });
      }

      const itens: GuestChargeItem[] = [];

      for (const t of tickets || []) {
        const cobranca = cobrancaPorTicket.get(t.id);
        if (cobranca?.status && STATUS_ENCERRADOS.has(cobranca.status)) continue;

        const base = {
          id: t.id,
          charge_id: cobranca?.id ?? null,
          charge_status: cobranca?.status ?? null,
          subject: t.subject,
          property_name: (t.properties as { name?: string } | null)?.name || "Imóvel desconhecido",
          guest_checkout_date: t.guest_checkout_date,
          amount_cents: cobranca?.amount_cents || t.charge_draft_amount_cents || null,
          feita: t.status === "concluido",
          attachments_count: (t.ticket_attachments as { count: number }[] | null)?.[0]?.count ?? 0,
        };

        const prazo = prazoHospede(t.guest_checkout_date);
        itens.push({
          ...base,
          cobrar_ate: prazo.ultimoDia,
          dias_restantes: prazo.diasRestantes,
          grupo: prazo.situacao,
        });
      }

      const ordemGrupo = { acabando: 0, no_prazo: 1, vencido: 2, sem_data: 3 } as const;
      return itens.sort((a, b) => {
        const porGrupo = ordemGrupo[a.grupo] - ordemGrupo[b.grupo];
        if (porGrupo !== 0) return porGrupo;
        const da = a.dias_restantes ?? 0;
        const db = b.dias_restantes ?? 0;
        // No prazo: o que vence antes primeiro. Vencido: o que venceu há menos tempo primeiro.
        return a.grupo === "vencido" ? db - da : da - db;
      });
    },
  });
}
