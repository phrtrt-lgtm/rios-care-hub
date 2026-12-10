/**
 * Vídeos institucionais por WhatsApp aos proprietários (§3.23 do CLAUDE.md).
 * O texto do modelo aprovado na Meta fica aqui para a prévia da tela mostrar
 * exatamente o que o proprietário recebe. Mudou o modelo na Meta, mude aqui.
 */
import { supabase } from "@/integrations/supabase/client";

export const BUCKET_VIDEOS = "videos";
export const PASTA_WHATSAPP = "whatsapp";
/** Limite da Meta para vídeo no cabeçalho do modelo. */
export const LIMITE_VIDEO_BYTES = 16 * 1024 * 1024;
export const LIMITE_TEXTO = 700;

/** Corpo do modelo `video_institucional_rios`: {{1}} = primeiro nome, {{2}} = texto. */
export const MODELO_CORPO = "Olá, {{1}}! Aqui é da RIOS Hospedagens.\n\n{{2}}\n\nUm abraço da equipe RIOS.";
export const MODELO_RODAPE = "RIOS Hospedagens";

export function primeiroNome(nome: string | null | undefined): string {
  const p = String(nome ?? "").trim().split(/\s+/)[0] ?? "";
  if (!p) return "tudo bem";
  return p.charAt(0).toLocaleUpperCase("pt-BR") + p.slice(1).toLocaleLowerCase("pt-BR");
}

/** O texto como o proprietário vê. A Meta junta as quebras de linha do texto. */
export function corpoDaMensagem(nome: string, texto: string): string {
  return MODELO_CORPO.replace("{{1}}", primeiroNome(nome)).replace(
    "{{2}}",
    texto.replace(/\s+/g, " ").trim() || "…",
  );
}

export const telefoneValido = (s: string | null | undefined) => {
  const d = String(s ?? "").replace(/\D/g, "");
  return d.length >= 10 && d.length <= 13;
};

export type StatusEnvio = "pendente" | "enviado" | "falhou" | "sem_telefone";

export const STATUS_ENVIO: Record<StatusEnvio, { rotulo: string; tom: "success" | "destructive" | "warning" | "neutral" }> = {
  enviado: { rotulo: "Enviado", tom: "success" },
  falhou: { rotulo: "Falhou", tom: "destructive" },
  sem_telefone: { rotulo: "Sem telefone", tom: "warning" },
  pendente: { rotulo: "Na fila", tom: "neutral" },
};

/** As tabelas ainda não estão no types.ts: cliente sem tipos. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const semTipos = () => supabase as any;

export const urlPublicaVideo = (caminho: string) =>
  supabase.storage.from(BUCKET_VIDEOS).getPublicUrl(caminho).data.publicUrl;

export function formatarTamanho(bytes: number): string {
  if (!bytes) return "—";
  return `${(bytes / 1048576).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`;
}
