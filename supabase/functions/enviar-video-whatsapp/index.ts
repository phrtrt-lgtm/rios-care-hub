// enviar-video-whatsapp — manda um vídeo institucional por WhatsApp aos
// proprietários (pedido do gestor, 2026-12-10). Só admin.
//
// O vídeo vai no cabeçalho de um modelo de MARKETING aprovado na Meta
// (WA_TEMPLATE_VIDEO, padrão "video_institucional_rios": cabeçalho de vídeo +
// corpo "Olá, {{1}}! ... {{2}} ..."). Quem fala com a Meta é a função central
// de WhatsApp (projeto Sistema de Roupas de Cama), que precisa aceitar o campo
// `cabecalho: { tipo: "video", link }`.
//
// Ações:
// { acao: "teste", video_path, texto, telefone, nome? }
//   Um envio só, para conferir antes de mandar aos proprietários.
// { acao: "enviar", titulo, video_path, texto, owner_ids: [uuid] }
//   Cria o registro em whatsapp_videos, uma linha por proprietário em
//   whatsapp_videos_envios e manda um por um. Falha de um não pára os outros.
//
// O vídeo tem que estar no bucket público `videos`, em MP4, com até 16 MB
// (limite da Meta para vídeo de cabeçalho).
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.1";
import { exigirPapel } from "../_shared/auth-guard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CENTRAL_URL = "https://gxsdefecwamziirfbzlk.supabase.co/functions/v1/notificar";
const TEMPLATE = Deno.env.get("WA_TEMPLATE_VIDEO") ?? "video_institucional_rios";
const BUCKET = "videos";
const LIMITE_BYTES = 16 * 1024 * 1024;
const MAX_DESTINOS = 120;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A Meta recusa parâmetro com quebra de linha, tab ou 4+ espaços seguidos. */
const umaLinha = (s: string) => String(s ?? "").replace(/\s+/g, " ").trim();

function primeiroNome(nome: string | null | undefined): string {
  const p = umaLinha(nome ?? "").split(" ")[0] ?? "";
  if (!p) return "tudo bem";
  return p.charAt(0).toLocaleUpperCase("pt-BR") + p.slice(1).toLocaleLowerCase("pt-BR");
}

const soDigitos = (s: string | null | undefined) => String(s ?? "").replace(/\D/g, "");
const telefoneValido = (s: string | null | undefined) => {
  const d = soDigitos(s);
  return d.length >= 10 && d.length <= 13;
};

type Resultado = { ok: boolean; messageId: string | null; erro: string | null };

async function enviarCentral(telefone: string, params: string[], videoUrl: string): Promise<Resultado> {
  const chave = Deno.env.get("NOTIFICAR_KEY");
  if (!chave) return { ok: false, messageId: null, erro: "NOTIFICAR_KEY não configurada neste projeto." };
  try {
    const resp = await fetch(CENTRAL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-rios-key": chave },
      body: JSON.stringify({
        template: TEMPLATE,
        params,
        para: [telefone],
        cabecalho: { tipo: "video", link: videoUrl },
      }),
    });
    const texto = await resp.text();
    let dados: any = null;
    try { dados = JSON.parse(texto); } catch { /* resposta não-JSON */ }
    const r = dados?.resultados?.[0];
    if (resp.ok && r?.ok) return { ok: true, messageId: r.id ?? null, erro: null };
    const erro = r?.erro || dados?.erro || dados?.error || `HTTP ${resp.status}: ${texto.slice(0, 300)}`;
    return { ok: false, messageId: null, erro: typeof erro === "string" ? erro : JSON.stringify(erro) };
  } catch (e) {
    return { ok: false, messageId: null, erro: `Falha de rede ao chamar a função central: ${(e as Error).message}` };
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  const { autor, resposta } = await exigirPapel(req, ["admin"], corsHeaders);
  if (resposta) return resposta;

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Corpo inválido." }, 400); }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // ---- vídeo: existe no bucket, é MP4 e cabe no limite da Meta ----
  const videoPath = String(body?.video_path ?? "").replace(/^\/+/, "");
  if (!videoPath || videoPath.includes("..")) return json({ error: "Escolha o vídeo." }, 400);
  const barra = videoPath.lastIndexOf("/");
  const pasta = barra >= 0 ? videoPath.slice(0, barra) : "";
  const arquivo = barra >= 0 ? videoPath.slice(barra + 1) : videoPath;
  const { data: lista, error: erroLista } = await admin.storage.from(BUCKET).list(pasta, { search: arquivo, limit: 100 });
  if (erroLista) return json({ error: `Não consegui conferir o vídeo: ${erroLista.message}` }, 500);
  const obj = (lista ?? []).find((o: any) => o.name === arquivo);
  if (!obj) return json({ error: "Vídeo não encontrado no armazenamento." }, 404);
  const tamanho = Number((obj as any).metadata?.size ?? 0);
  const tipo = String((obj as any).metadata?.mimetype ?? "");
  if (tipo && tipo !== "video/mp4") return json({ error: "A Meta só aceita MP4 no cabeçalho." }, 422);
  if (tamanho > LIMITE_BYTES) {
    return json({ error: `O vídeo tem ${(tamanho / 1048576).toFixed(1)} MB; a Meta aceita até 16 MB.` }, 422);
  }
  const videoUrl = admin.storage.from(BUCKET).getPublicUrl(videoPath).data.publicUrl;

  const texto = umaLinha(body?.texto ?? "");
  if (!texto) return json({ error: "Escreva o texto da mensagem." }, 400);
  if (texto.length > 700) return json({ error: "Texto longo demais (máximo 700 caracteres)." }, 400);

  const { data: perfilAutor } = await admin.from("profiles").select("name").eq("id", autor!.id).maybeSingle();

  // ---- teste: um envio só ----
  if (body?.acao === "teste") {
    const telefone = soDigitos(body?.telefone);
    if (!telefoneValido(telefone)) return json({ error: "Telefone inválido." }, 400);
    const nome = umaLinha(body?.nome ?? perfilAutor?.name ?? "");
    const { data: registro } = await admin.from("whatsapp_videos").insert({
      titulo: "Teste",
      video_path: videoPath,
      texto,
      teste: true,
      total: 1,
      criado_por: autor!.id,
      criado_por_nome: perfilAutor?.name ?? null,
    }).select("id").single();
    const r = await enviarCentral(telefone, [primeiroNome(nome), texto], videoUrl);
    if (registro) {
      await admin.from("whatsapp_videos_envios").insert({
        video_id: registro.id,
        nome: nome || null,
        telefone,
        status: r.ok ? "enviado" : "falhou",
        message_id: r.messageId,
        erro: r.erro,
        enviado_em: r.ok ? new Date().toISOString() : null,
      });
      await admin.from("whatsapp_videos").update({ concluido_em: new Date().toISOString() }).eq("id", registro.id);
    }
    return r.ok
      ? json({ ok: true, message_id: r.messageId })
      : json({ error: `A Meta não aceitou: ${r.erro ?? "erro sem descrição"}` }, 502);
  }

  if (body?.acao !== "enviar") return json({ error: "Ação desconhecida." }, 400);

  // ---- envio aos proprietários ----
  const titulo = umaLinha(body?.titulo ?? "");
  if (titulo.length < 2) return json({ error: "Dê um nome ao envio." }, 400);
  const ids = [...new Set((Array.isArray(body?.owner_ids) ? body.owner_ids : []).map(String))];
  if (!ids.length) return json({ error: "Escolha ao menos um proprietário." }, 400);
  if (ids.length > MAX_DESTINOS) return json({ error: `No máximo ${MAX_DESTINOS} por envio.` }, 400);

  const { data: perfis, error: erroPerfis } = await admin
    .from("profiles")
    .select("id, name, phone, role")
    .in("id", ids);
  if (erroPerfis) return json({ error: erroPerfis.message }, 500);
  const donos = (perfis ?? []).filter((p: any) => p.role === "owner");
  if (donos.length !== ids.length) return json({ error: "A lista tem quem não é proprietário." }, 400);

  const { data: registro, error: erroRegistro } = await admin.from("whatsapp_videos").insert({
    titulo,
    video_path: videoPath,
    texto,
    total: donos.length,
    criado_por: autor!.id,
    criado_por_nome: perfilAutor?.name ?? null,
  }).select("id").single();
  if (erroRegistro || !registro) return json({ error: erroRegistro?.message ?? "Falha ao registrar o envio." }, 500);

  const { data: linhas, error: erroLinhas } = await admin.from("whatsapp_videos_envios").insert(
    donos.map((p: any) => ({
      video_id: registro.id,
      owner_id: p.id,
      nome: p.name,
      telefone: telefoneValido(p.phone) ? soDigitos(p.phone) : null,
      status: telefoneValido(p.phone) ? "pendente" : "sem_telefone",
    })),
  ).select("id, nome, telefone, status");
  if (erroLinhas) return json({ error: erroLinhas.message }, 500);

  let enviados = 0;
  let falhas = 0;
  const semTelefone = (linhas ?? []).filter((l: any) => l.status === "sem_telefone").length;
  for (const l of (linhas ?? []).filter((x: any) => x.status === "pendente")) {
    const r = await enviarCentral(l.telefone, [primeiroNome(l.nome), texto], videoUrl);
    if (r.ok) enviados++; else falhas++;
    await admin.from("whatsapp_videos_envios").update({
      status: r.ok ? "enviado" : "falhou",
      message_id: r.messageId,
      erro: r.erro,
      enviado_em: r.ok ? new Date().toISOString() : null,
    }).eq("id", l.id);
    await pausa(250);
  }

  await admin.from("whatsapp_videos").update({ concluido_em: new Date().toISOString() }).eq("id", registro.id);
  return json({ id: registro.id, total: donos.length, enviados, falhas, sem_telefone: semTelefone });
});
