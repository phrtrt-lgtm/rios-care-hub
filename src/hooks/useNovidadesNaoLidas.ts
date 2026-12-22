import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Quantas novidades a pessoa ainda não viu, para a pílula do painel.
 *
 * Fica num arquivo só dele de propósito: a pílula mora em páginas que entram
 * no pacote inicial do portal, e o resto das Novidades (`useNovidades.ts`,
 * `lib/novidades.ts`) só deve ser baixado por quem abre o feed. Não importe
 * aqui nada dessas duas.
 */

export const CHAVE_NAO_LIDAS = ["novidades", "nao-lidas"] as const;

export interface NaoLidas {
  total: number;
  ultimaId: string | null;
  ultimaTitulo: string | null;
}

const NENHUMA: NaoLidas = { total: 0, ultimaId: null, ultimaTitulo: null };

/** Nunca derruba a tela: sem resposta (ou antes de a função existir no banco), é zero. */
export function useNovidadesNaoLidas(ativo = true) {
  return useQuery<NaoLidas>({
    queryKey: CHAVE_NAO_LIDAS,
    enabled: ativo,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async () => {
      // a função `novidades_nao_lidas` ainda não está no types.ts: cliente sem tipos
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any).rpc("novidades_nao_lidas");
      if (error) return NENHUMA;
      return { total: Number(data?.total ?? 0), ultimaId: data?.ultima_id ?? null, ultimaTitulo: data?.ultima_titulo ?? null };
    },
  });
}
