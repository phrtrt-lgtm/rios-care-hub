import { useCallback, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { descreverErroDaFunction } from "@/lib/erroFunction";
import { CHAVE_NAO_LIDAS } from "@/hooks/useNovidadesNaoLidas";
import {
  BUCKET_NOVIDADES,
  caminhosDasMidias,
  type CategoriaNovidade,
  type MidiaNovidade,
  type ModeloWhatsapp,
  type Novidade,
  type NovidadeDaEquipe,
  type PreferenciasDeAviso,
  type StatusNovidade,
} from "@/lib/novidades";
import { assinarCaminhos, versaoDosEnderecos } from "@/lib/novidadesEnderecos";

/**
 * Consultas das Novidades. As tabelas e funções (`novidades_*`) ainda não
 * estão no `types.ts`: tudo passa pelo cliente sem tipos.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sem = () => supabase as any;

export const CHAVES_NOVIDADES = {
  feed: ["novidades", "feed"] as const,
  /** O contador da pílula do painel mora em `useNovidadesNaoLidas.ts` (fora deste pacote) */
  naoLidas: CHAVE_NAO_LIDAS,
  painel: ["novidades", "painel"] as const,
  destinatarios: ["novidades", "destinatarios"] as const,
  config: ["novidades", "config"] as const,
  envios: (id: string | null) => ["novidades", "envios", id] as const,
};

/* -------------------------------------------------------------------------- */
/* Feed (proprietário e equipe)                                                */
/* -------------------------------------------------------------------------- */

export interface FeedNovidades {
  posts: Novidade[];
  naoLidas: number;
  preferencias: PreferenciasDeAviso;
  /** Pode publicar (admin ou agent) */
  editor: boolean;
  /** Sobe quando o endereço de algum arquivo muda, para a tela redesenhar com os novos */
  enderecos: number;
}

const arrumarMidias = (m: unknown): MidiaNovidade[] => (Array.isArray(m) ? (m as MidiaNovidade[]).filter((x) => x && x.caminho) : []);

async function buscarFeed(): Promise<FeedNovidades> {
  const { data, error } = await sem().rpc("novidades_feed");
  if (error) throw error;
  if (data?.erro) throw new Error(data.erro === "sem_acesso" ? "Esta conta não tem acesso às novidades." : "Entre de novo para ver as novidades.");
  const posts = ((data?.posts ?? []) as Novidade[]).map((p) => ({ ...p, midias: arrumarMidias(p.midias) }));
  // o bucket é privado: as fotos e os vídeos já saem daqui com o endereço assinado
  await assinarCaminhos(caminhosDasMidias(posts));
  return {
    posts,
    naoLidas: Number(data?.nao_lidas ?? 0),
    preferencias: { email: data?.preferencias?.email !== false, whatsapp: data?.preferencias?.whatsapp !== false },
    editor: data?.editor === true,
    enderecos: versaoDosEnderecos(),
  };
}

export function useFeedNovidades() {
  return useQuery({ queryKey: CHAVES_NOVIDADES.feed, queryFn: buscarFeed, staleTime: 60_000 });
}

/**
 * Marca como lidas as publicações que a pessoa viu. Junta os avisos de alguns
 * instantes numa chamada só. A marca "Nova" continua na tela durante a visita:
 * só o número do cabeçalho é atualizado.
 */
export function useMarcarLidas() {
  const qc = useQueryClient();
  const fila = useRef(new Set<string>());
  const relogio = useRef<number>();

  const despachar = useCallback(async () => {
    const ids = [...fila.current];
    fila.current.clear();
    if (ids.length === 0) return;
    const { error } = await sem().rpc("novidades_marcar_lidas", { p_ids: ids });
    if (!error) void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.naoLidas });
  }, [qc]);

  useEffect(
    () => () => {
      window.clearTimeout(relogio.current);
      void despachar();
    },
    [despachar],
  );

  return useCallback(
    (id: string) => {
      fila.current.add(id);
      window.clearTimeout(relogio.current);
      relogio.current = window.setTimeout(() => void despachar(), 900);
    },
    [despachar],
  );
}

export function useCurtirNovidade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, curtir }: { id: string; curtir: boolean }) => {
      const { data, error } = await sem().rpc("novidade_curtir", { p_id: id, p_curtir: curtir });
      if (error) throw error;
      return Number(data ?? 0);
    },
    onMutate: async ({ id, curtir }) => {
      await qc.cancelQueries({ queryKey: CHAVES_NOVIDADES.feed });
      const antes = qc.getQueryData<FeedNovidades>(CHAVES_NOVIDADES.feed);
      qc.setQueryData<FeedNovidades>(CHAVES_NOVIDADES.feed, (a) =>
        a
          ? {
              ...a,
              posts: a.posts.map((p) =>
                p.id === id ? { ...p, curtiu: curtir, curtidas: Math.max(0, p.curtidas + (p.curtiu === curtir ? 0 : curtir ? 1 : -1)) } : p,
              ),
            }
          : a,
      );
      return { antes };
    },
    onError: (_e, _v, contexto) => {
      if (contexto?.antes) qc.setQueryData(CHAVES_NOVIDADES.feed, contexto.antes);
    },
    onSuccess: (total, { id }) => {
      qc.setQueryData<FeedNovidades>(CHAVES_NOVIDADES.feed, (a) =>
        a ? { ...a, posts: a.posts.map((p) => (p.id === id ? { ...p, curtidas: total } : p)) } : a,
      );
    },
  });
}

/** Grava por onde a pessoa quer ser avisada. Com `userId`, a equipe grava por um proprietário. */
export function useSalvarPreferencias() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ email, whatsapp, userId }: PreferenciasDeAviso & { userId?: string }) => {
      const { error } = await sem().rpc("novidades_salvar_preferencias", {
        p_email: email,
        p_whatsapp: whatsapp,
        p_user_id: userId ?? null,
      });
      if (error) throw error;
      return { email, whatsapp, userId };
    },
    onSuccess: ({ email, whatsapp, userId }) => {
      if (!userId) {
        qc.setQueryData<FeedNovidades>(CHAVES_NOVIDADES.feed, (a) => (a ? { ...a, preferencias: { email, whatsapp } } : a));
      }
      void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.destinatarios });
    },
  });
}

/* -------------------------------------------------------------------------- */
/* Equipe                                                                      */
/* -------------------------------------------------------------------------- */

export interface PainelNovidades {
  posts: NovidadeDaEquipe[];
  proprietarios: number;
  /** Como em `FeedNovidades.enderecos` */
  enderecos: number;
}

export function usePainelNovidades() {
  return useQuery<PainelNovidades>({
    queryKey: CHAVES_NOVIDADES.painel,
    staleTime: 15_000,
    queryFn: async () => {
      const { data, error } = await sem().rpc("novidades_painel");
      if (error) throw error;
      if (data?.erro) throw new Error("Só admin e atendimento publicam novidades.");
      const posts = ((data?.posts ?? []) as NovidadeDaEquipe[]).map((p) => ({ ...p, midias: arrumarMidias(p.midias), envios: p.envios ?? {} }));
      await assinarCaminhos(caminhosDasMidias(posts));
      return { posts, proprietarios: Number(data?.proprietarios ?? 0), enderecos: versaoDosEnderecos() };
    },
  });
}

export interface Destinatario {
  owner_id: string;
  nome: string | null;
  email: string | null;
  telefone: string | null;
  quer_email: boolean;
  quer_whatsapp: boolean;
}

/** Quem recebe os avisos, pela mesma regra que a function usa para enviar. */
export function useDestinatarios(ativo = true) {
  return useQuery<Destinatario[]>({
    queryKey: CHAVES_NOVIDADES.destinatarios,
    enabled: ativo,
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await sem().rpc("novidades_destinatarios");
      if (error) throw error;
      return (data ?? []) as Destinatario[];
    },
  });
}

/** Quantos receberiam por cada canal, hoje. */
export function contarDestinatarios(lista: Destinatario[] | undefined) {
  const todos = lista ?? [];
  return {
    total: todos.length,
    email: todos.filter((d) => d.email && d.quer_email).length,
    whatsapp: todos.filter((d) => d.telefone && d.quer_whatsapp).length,
    semTelefone: todos.filter((d) => !d.telefone).length,
    naoQueremEmail: todos.filter((d) => !d.quer_email).length,
    naoQueremWhatsapp: todos.filter((d) => !d.quer_whatsapp).length,
  };
}

export interface RascunhoNovidade {
  id: string;
  titulo: string;
  resumo: string;
  corpo: string;
  categoria: CategoriaNovidade;
  midias: MidiaNovidade[];
  capa: string | null;
  fixada: boolean;
}

/** Cria ou atualiza o texto e as mídias. O status só muda por `mudarNovidade` ou pela publicação. */
export async function salvarNovidade(dados: RascunhoNovidade, nova: boolean): Promise<void> {
  const campos = {
    titulo: dados.titulo.trim(),
    resumo: dados.resumo.trim(),
    corpo: dados.corpo.trim(),
    categoria: dados.categoria,
    midias: dados.midias,
    capa: dados.capa,
    fixada: dados.fixada,
  };
  const { error } = nova
    ? await sem().from("novidades").insert({ id: dados.id, ...campos })
    : await sem().from("novidades").update(campos).eq("id", dados.id);
  if (error) throw new Error(error.message);
}

export async function mudarNovidade(id: string, campos: { fixada?: boolean; status?: StatusNovidade }): Promise<void> {
  const { error } = await sem().from("novidades").update(campos).eq("id", id);
  if (error) throw new Error(error.message);
}

/** Apaga a publicação e os arquivos dela. */
export async function excluirNovidade(id: string): Promise<void> {
  const pasta = supabase.storage.from(BUCKET_NOVIDADES);
  const { data: arquivos } = await pasta.list(id, { limit: 200 });
  if (arquivos && arquivos.length > 0) await pasta.remove(arquivos.map((a) => `${id}/${a.name}`));
  const { error } = await sem().from("novidades").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export interface CanaisDeAviso {
  email: boolean;
  whatsapp: boolean;
  portal: boolean;
}

export interface ResultadoPublicacao {
  fila: { email: number; whatsapp: number };
  portal: number;
  sem_destino: number;
  nao_quer: number;
  ja_enviados: number;
}

async function chamar<T>(corpo: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("publicar-novidade", { body: corpo });
  if (error) throw new Error(await descreverErroDaFunction(error, "Não deu para falar com o servidor. Tente de novo."));
  if (data?.error) throw new Error(String(data.error));
  return data as T;
}

export const publicarNovidade = (id: string, canais: CanaisDeAviso) =>
  chamar<ResultadoPublicacao>({ acao: "publicar", id, canais });

export interface ResultadoTeste {
  email?: { ok: boolean; erro: string | null; para?: string };
  whatsapp?: { ok: boolean; erro: string | null; para?: string; modelo?: string };
}

export const testarNovidade = (id: string, canais: { email: boolean; whatsapp: boolean }, telefone?: string) =>
  chamar<ResultadoTeste>({ acao: "teste", id, canais, telefone });

export interface EnvioNovidade {
  id: string;
  owner_id: string;
  owner_nome: string | null;
  canal: "email" | "whatsapp";
  destino: string | null;
  status: string;
  erro: string | null;
  enviado_em: string | null;
}

/** Os envios de uma publicação; enquanto houver alguém na fila, relê a cada 2 s. */
export function useEnviosDaNovidade(id: string | null) {
  return useQuery<EnvioNovidade[]>({
    queryKey: CHAVES_NOVIDADES.envios(id),
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await sem()
        .from("novidades_envios")
        .select("id, owner_id, owner_nome, canal, destino, status, erro, enviado_em")
        .eq("novidade_id", id)
        .order("owner_nome", { ascending: true });
      if (error) throw error;
      return (data ?? []) as EnvioNovidade[];
    },
    refetchInterval: (consulta) => ((consulta.state.data ?? []).some((e) => e.status === "pendente") ? 2000 : false),
  });
}

/** Formato do WhatsApp (`system_config.novidades`). Sem a linha, é o de texto. */
export function useModeloWhatsapp(ativo = true) {
  return useQuery<ModeloWhatsapp>({
    queryKey: CHAVES_NOVIDADES.config,
    enabled: ativo,
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await sem().from("system_config").select("value").eq("key", "novidades").maybeSingle();
      return data?.value?.whatsapp_modelo === "novidade_rios" ? "novidade_rios" : "notificacao_rios";
    },
  });
}

export async function salvarModeloWhatsapp(modelo: ModeloWhatsapp): Promise<void> {
  const { data: existente } = await sem().from("system_config").select("id").eq("key", "novidades").maybeSingle();
  const valor = { whatsapp_modelo: modelo };
  const { error } = existente
    ? await sem().from("system_config").update({ value: valor }).eq("key", "novidades")
    : await sem().from("system_config").insert({ key: "novidades", value: valor });
  if (error) throw new Error(error.message);
}
