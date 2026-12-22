import { differenceInCalendarDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Camera, Lightbulb, Megaphone, MonitorSmartphone, Sparkles, TrendingUp, type LucideIcon } from "lucide-react";
import type { Tom } from "@/components/painel/tons";
import { BUCKET_NOVIDADES, ehCaminhoDoBucket, enderecoGuardado } from "@/lib/novidadesEnderecos";

/**
 * Novidades da RIOS: o feed de notícias dos proprietários (`/novidades`) e a
 * tela de publicação da equipe (`/admin/novidades`). Aqui ficam os tipos e o
 * vocabulário; as consultas estão em `src/hooks/useNovidades.ts`.
 */

export { BUCKET_NOVIDADES };

export type CategoriaNovidade = "novidade" | "portal" | "mercado" | "dica" | "bastidores" | "comunicado";
export type StatusNovidade = "rascunho" | "publicada" | "arquivada";

export interface MidiaNovidade {
  id: string;
  tipo: "imagem" | "video";
  /** Caminho no bucket `novidades` (ou endereço completo). A tela nunca usa o caminho direto: passa por `urlDaMidia` */
  caminho: string;
  largura: number;
  altura: number;
  /** Versão pequena, para o mosaico e para a cena 3D */
  miniatura?: string;
  /** Vídeo: quadro de capa */
  poster?: string;
  /** Vídeo: duração em segundos */
  duracao?: number;
  legenda?: string;
}

export interface Novidade {
  id: string;
  titulo: string;
  resumo: string;
  corpo: string;
  categoria: CategoriaNovidade;
  midias: MidiaNovidade[];
  capa: string | null;
  fixada: boolean;
  publicada_em: string | null;
  autor_nome: string | null;
  lida: boolean;
  curtiu: boolean;
  curtidas: number;
}

/** A publicação como a equipe a vê em `/admin/novidades`, com os números. */
export interface NovidadeDaEquipe extends Omit<Novidade, "lida" | "curtiu"> {
  status: StatusNovidade;
  envio_iniciado_em: string | null;
  created_at: string;
  updated_at: string;
  /** Proprietários que abriram */
  leituras: number;
  /** "email:enviado" → 12, "whatsapp:falhou" → 1 … */
  envios: Record<string, number>;
}

export interface PreferenciasDeAviso {
  email: boolean;
  whatsapp: boolean;
}

export const CATEGORIAS: Record<CategoriaNovidade, { rotulo: string; tom: Tom; icone: LucideIcon; token: string }> = {
  novidade: { rotulo: "Novidade", tom: "primary", icone: Sparkles, token: "--primary" },
  portal: { rotulo: "Portal", tom: "info", icone: MonitorSmartphone, token: "--info" },
  mercado: { rotulo: "Mercado", tom: "success", icone: TrendingUp, token: "--success" },
  dica: { rotulo: "Dica", tom: "warning", icone: Lightbulb, token: "--warning" },
  bastidores: { rotulo: "Bastidores", tom: "neutral", icone: Camera, token: "--muted-foreground" },
  comunicado: { rotulo: "Comunicado", tom: "destructive", icone: Megaphone, token: "--destructive" },
};

export const ORDEM_CATEGORIAS = Object.keys(CATEGORIAS) as CategoriaNovidade[];

export const categoriaDe = (c: string | null | undefined) => CATEGORIAS[(c ?? "") as CategoriaNovidade] ?? CATEGORIAS.novidade;

export const STATUS_NOVIDADE: Record<StatusNovidade, { rotulo: string; tom: Tom }> = {
  rascunho: { rotulo: "Rascunho", tom: "warning" },
  publicada: { rotulo: "Publicada", tom: "success" },
  arquivada: { rotulo: "Arquivada", tom: "neutral" },
};

/* -------------------------------------------------------------------------- */
/* Mídia                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Endereço de um arquivo do bucket. O bucket é privado: o endereço é assinado,
 * e quem busca as publicações já deixou tudo assinado (`assinarCaminhos`, em
 * `novidadesEnderecos.ts`), então aqui a resposta é na hora. Sem assinatura
 * (arquivo apagado, servidor fora do ar) volta `null` e a tela mostra o espaço
 * vazio. Endereço completo ou de `public/` passa direto.
 */
export function urlDaMidia(caminho: string | null | undefined): string | null {
  if (!caminho) return null;
  if (!ehCaminhoDoBucket(caminho)) return caminho;
  return enderecoGuardado(caminho);
}

/** Todos os arquivos destas publicações, na ordem em que aparecem (as versões pequenas antes). */
export function caminhosDasMidias(posts: ReadonlyArray<Pick<Novidade, "capa" | "midias">>): string[] {
  const lista: string[] = [];
  for (const p of posts) {
    for (const m of p.midias) {
      if (m.miniatura) lista.push(m.miniatura);
      if (m.poster) lista.push(m.poster);
      lista.push(m.caminho);
    }
    if (p.capa) lista.push(p.capa);
  }
  return lista;
}

/** A imagem que representa a mídia em tamanho cheio (no vídeo, o quadro de capa). */
export const imagemDaMidia = (m: MidiaNovidade) => urlDaMidia(m.tipo === "video" ? (m.poster ?? m.miniatura) : m.caminho);

/** A versão pequena, para mosaico e miniaturas. */
export const miniaturaDaMidia = (m: MidiaNovidade) => urlDaMidia(m.miniatura ?? (m.tipo === "video" ? m.poster : m.caminho));

/** Caminho da capa: a escolhida ou, sem ela, a primeira mídia. */
export function capaDaNovidade(n: Pick<Novidade, "capa" | "midias">): string | null {
  if (n.capa) return n.capa;
  const primeira = n.midias[0];
  if (!primeira) return null;
  return primeira.tipo === "video" ? (primeira.poster ?? null) : primeira.caminho;
}

/** Miniatura da capa (cai na capa inteira quando não há versão pequena). */
export function miniaturaDaCapa(n: Pick<Novidade, "capa" | "midias">): string | null {
  const capa = capaDaNovidade(n);
  if (!capa) return null;
  const dona = n.midias.find((m) => m.caminho === capa || m.poster === capa);
  return urlDaMidia(dona?.miniatura ?? capa);
}

export const proporcaoDaMidia = (m: Pick<MidiaNovidade, "largura" | "altura">) =>
  m.largura > 0 && m.altura > 0 ? m.largura / m.altura : 16 / 9;

/** "1:05" */
export function duracaoCurta(segundos: number | null | undefined): string {
  if (!segundos || !Number.isFinite(segundos)) return "";
  const s = Math.round(segundos);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/* -------------------------------------------------------------------------- */
/* Texto e datas                                                               */
/* -------------------------------------------------------------------------- */

/** Resumo tirado do começo do texto, quando a pessoa não escreveu um. */
export function resumoAutomatico(corpo: string, max = 220): string {
  const limpo = corpo
    .replace(/\*\*/g, "")
    .replace(/^#+\s*/gm, "")
    .replace(/^-\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  if (limpo.length <= max) return limpo;
  const corte = limpo.slice(0, max - 1);
  const espaco = corte.lastIndexOf(" ");
  return `${(espaco > max * 0.6 ? corte.slice(0, espaco) : corte).replace(/[\s.,;:!?-]+$/, "")}…`;
}

/** "Hoje", "Ontem", "Há 3 dias", "12 de dezembro". */
export function quandoFoi(iso: string | null | undefined, agora = new Date()): string {
  if (!iso) return "";
  const dia = new Date(iso);
  if (Number.isNaN(dia.getTime())) return "";
  const dias = differenceInCalendarDays(agora, dia);
  if (dias <= 0) return "Hoje";
  if (dias === 1) return "Ontem";
  if (dias < 7) return `Há ${dias} dias`;
  return format(dia, dia.getFullYear() === agora.getFullYear() ? "d 'de' MMMM" : "d 'de' MMM 'de' yyyy", { locale: ptBR });
}

export function primeiroNomeDe(nome: string | null | undefined): string {
  const p = (nome ?? "").trim().split(/\s+/)[0] ?? "";
  return p ? p.charAt(0).toLocaleUpperCase("pt-BR") + p.slice(1).toLocaleLowerCase("pt-BR") : "";
}

/* -------------------------------------------------------------------------- */
/* Avisos                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Corpo do modelo de WhatsApp com imagem (`novidade_rios`), como tem que ser
 * cadastrado na Meta. Serve só para a prévia da tela: mudou lá, mude aqui.
 */
export const MODELO_WHATSAPP_IMAGEM = [
  "Olá, {{1}}! Tem novidade da RIOS para você.",
  "*{{2}}*",
  "{{3}}",
  "Abra o portal para ver as fotos e os vídeos.",
];

export type ModeloWhatsapp = "notificacao_rios" | "novidade_rios";

/**
 * Imagem que vai no WhatsApp com foto quando a publicação não tem mídia.
 * A pasta é `public/feed/` e não `public/novidades/`, que disputaria o endereço
 * com a rota `/novidades`. A function `publicar-novidade` aponta para o mesmo arquivo.
 */
export const CAPA_PADRAO = "/feed/capa-padrao.jpg";

export const STATUS_ENVIO: Record<string, { rotulo: string; tom: Tom }> = {
  pendente: { rotulo: "Na fila", tom: "info" },
  enviado: { rotulo: "Enviado", tom: "success" },
  falhou: { rotulo: "Falhou", tom: "destructive" },
  sem_destino: { rotulo: "Sem contato", tom: "neutral" },
  nao_quer: { rotulo: "Não quer receber", tom: "neutral" },
};
