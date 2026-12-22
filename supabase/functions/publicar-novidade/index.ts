// publicar-novidade — publica uma novidade no feed dos proprietários e avisa
// por e-mail, WhatsApp e notificação do portal (pedido do gestor, 2026-12-22).
// Admin e agent.
//
// Ações:
// { acao: "teste", id, canais: { email?, whatsapp? }, telefone? }
//   Manda o aviso de uma publicação (rascunho ou não) só para quem pediu o
//   teste: o e-mail vai para o endereço da própria conta e o WhatsApp para o
//   telefone informado (ou o da conta). Não grava nada.
// { acao: "publicar", id, canais: { email?, whatsapp?, portal? } }
//   Publica (se ainda não estava), responde na hora e segue enviando em
//   segundo plano, um por um: cada proprietário e canal tem a sua linha em
//   novidades_envios. Chamar de novo manda só para quem ainda não recebeu
//   (falhou ou ficou pendente); quem já recebeu não recebe duas vezes.
//
// Quem recebe é a função SQL novidades_destinatarios() (a mesma que a tela
// usa para mostrar a contagem). A notificação do portal vira push no
// aplicativo pelo trigger de `notifications`.
//
// WhatsApp: o modelo vem de system_config.novidades.whatsapp_modelo.
//   "notificacao_rios" (padrão, já aprovado): nome · "Novidade: título" · resumo + link
//   "novidade_rios" (imagem no cabeçalho; precisa existir e estar aprovado na
//     Meta): nome · título · resumo, com a capa da publicação no cabeçalho.
//
// Capa: o bucket `novidades` é privado. A capa vai no e-mail e no cabeçalho do
// WhatsApp por um endereço assinado aqui, com a service role, válido por um
// ano (depois disso a imagem de um e-mail antigo deixa de abrir).
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.76.1";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { exigirPapel } from "../_shared/auth-guard.ts";
import { getTemplate, renderTemplate } from "../_shared/template-renderer.ts";

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void } | undefined;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CENTRAL_URL = "https://gxsdefecwamziirfbzlk.supabase.co/functions/v1/notificar";
const PORTAL = "https://portal.rioshospedagens.com.br";
const BUCKET = "novidades";
/** Capa usada no WhatsApp com imagem quando a publicação não tem foto nem vídeo. */
const CAPA_PADRAO = `${PORTAL}/feed/capa-padrao.jpg`;
const MODELO_EMAIL = "novidade_publicada";
const MODELO_TEXTO = "notificacao_rios";
const MODELO_IMAGEM = "novidade_rios";
/** Um envio em andamento segura a publicação por este tempo; depois disso pode ser retomado. */
const TRAVA_MINUTOS = 10;
const PREFERENCIAS_URL = `${PORTAL}/novidades?avisos=1`;

const CATEGORIAS: Record<string, string> = {
  novidade: "Novidade",
  portal: "Portal",
  mercado: "Mercado",
  dica: "Dica",
  bastidores: "Bastidores",
  comunicado: "Comunicado",
};

type DB = SupabaseClient<any, any, any>;

interface Novidade {
  id: string;
  titulo: string;
  resumo: string | null;
  corpo: string | null;
  categoria: string;
  midias: Array<{ tipo?: string }> | null;
  capa: string | null;
  status: string;
}

interface Destinatario {
  owner_id: string;
  nome: string | null;
  email: string | null;
  telefone: string | null;
  quer_email: boolean;
  quer_whatsapp: boolean;
}

interface Linha {
  id: string;
  owner_id: string;
  owner_nome: string | null;
  canal: "email" | "whatsapp";
  destino: string | null;
  status: string;
  tentativas: number;
}

type Resultado = { ok: boolean; id: string | null; erro: string | null };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A Meta recusa parâmetro com quebra de linha, tab ou 4+ espaços seguidos. */
const umaLinha = (s: string | null | undefined) => String(s ?? "").replace(/\s+/g, " ").trim();

function cortar(texto: string, max: number): string {
  if (texto.length <= max) return texto;
  const corte = texto.slice(0, max - 1);
  const espaco = corte.lastIndexOf(" ");
  return `${(espaco > max * 0.6 ? corte.slice(0, espaco) : corte).replace(/[\s.,;:!?-]+$/, "")}…`;
}

function primeiroNome(nome: string | null | undefined): string {
  const p = umaLinha(nome).split(" ")[0] ?? "";
  if (!p) return "tudo bem";
  return p.charAt(0).toLocaleUpperCase("pt-BR") + p.slice(1).toLocaleLowerCase("pt-BR");
}

const escaparHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const soDigitos = (s: string | null | undefined) => String(s ?? "").replace(/\D/g, "");

/** Validades tentadas para o endereço assinado da capa, da mais longa para a mais curta. */
const VALIDADES_DA_CAPA_S = [365, 30, 7].map((dias) => dias * 24 * 60 * 60);

/**
 * Endereço que abre a capa sem login. Sem ele (arquivo apagado, Storage fora
 * do ar) volta `null`: o e-mail sai sem imagem e o WhatsApp com a capa padrão.
 */
async function enderecoDaCapa(admin: DB, caminho: string | null): Promise<string | null> {
  if (!caminho) return null;
  if (/^https?:\/\//i.test(caminho)) return caminho;
  for (const validade of VALIDADES_DA_CAPA_S) {
    try {
      const { data, error } = await admin.storage.from(BUCKET).createSignedUrl(caminho, validade);
      if (!error && data?.signedUrl) return data.signedUrl;
      console.error(`[publicar-novidade] capa ${caminho} não assinada (${validade}s): ${error?.message ?? "sem endereço"}`);
    } catch (e) {
      console.error(`[publicar-novidade] capa ${caminho} não assinada (${validade}s): ${(e as Error).message}`);
    }
  }
  return null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* -------------------------------------------------------------------------- */
/* O que vai na mensagem                                                       */
/* -------------------------------------------------------------------------- */

interface Mensagem {
  titulo: string;
  resumo: string;
  categoria: string;
  link: string;
  capaUrl: string | null;
  temVideo: boolean;
}

async function montarMensagem(admin: DB, n: Novidade): Promise<Mensagem> {
  const corpo = umaLinha((n.corpo ?? "").replace(/\*\*/g, "").replace(/^#+\s*/gm, ""));
  return {
    titulo: umaLinha(n.titulo),
    resumo: umaLinha(n.resumo) || cortar(corpo, 240) || "Abra o portal para ver.",
    categoria: CATEGORIAS[n.categoria] ?? "Novidade",
    link: `${PORTAL}/novidades/${n.id}`,
    capaUrl: await enderecoDaCapa(admin, n.capa),
    temVideo: (n.midias ?? []).some((m) => m?.tipo === "video"),
  };
}

/** Usado só se o modelo `novidade_publicada` não estiver no banco. */
const EMAIL_RESERVA = {
  subject: "Novidade da RIOS: {{titulo}}",
  body_html:
    `<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#11243a;">` +
    `<p style="background:#0f3150;color:#ffffff;font-size:20px;font-weight:bold;margin:0;padding:18px 28px;">Rios &bull; Novidades</p>` +
    `{{#if capa_url}}<a href="{{link}}"><img src="{{capa_url}}" width="640" alt="" style="display:block;width:100%;height:auto;border:0;"></a>{{/if}}` +
    `<div style="padding:28px;"><h1 style="font-size:24px;line-height:30px;color:#0f3150;margin:0 0 14px;">{{titulo}}</h1>` +
    `<p style="font-size:15px;line-height:22px;margin:0 0 8px;">Olá, {{owner_first_name}}.</p>` +
    `<p style="font-size:15px;line-height:22px;margin:0 0 22px;">{{resumo}}</p>` +
    `<p><a href="{{link}}" style="display:inline-block;background:#d36b4d;color:#ffffff;font-weight:bold;text-decoration:none;padding:12px 18px;border-radius:10px;">{{rotulo_botao}}</a></p>` +
    `<p style="font-size:12px;color:#6b7a8c;margin:24px 0 0;">Para escolher por onde quer ser avisado, <a href="{{preferencias_url}}" style="color:#6b7a8c;">abra as preferências no portal</a>.</p></div></div>`,
};

async function mandarEmail(
  resend: Resend,
  modelo: { subject: string; body_html: string },
  m: Mensagem,
  para: string,
  nome: string | null,
): Promise<Resultado> {
  const cru = {
    owner_first_name: primeiroNome(nome),
    titulo: m.titulo,
    resumo: m.resumo,
    categoria: m.categoria,
    rotulo_botao: m.temVideo ? "Assistir no portal" : "Ler no portal",
  };
  const html = renderTemplate(modelo.body_html, {
    owner_first_name: escaparHtml(cru.owner_first_name),
    titulo: escaparHtml(cru.titulo),
    resumo: escaparHtml(cru.resumo),
    categoria: escaparHtml(cru.categoria),
    rotulo_botao: cru.rotulo_botao,
    capa_url: m.capaUrl ?? "",
    link: m.link,
    preferencias_url: PREFERENCIAS_URL,
  });
  const assunto = umaLinha(renderTemplate(modelo.subject, cru));

  for (let tentativa = 0; tentativa < 2; tentativa++) {
    try {
      const { data, error } = await resend.emails.send({
        from: "RIOS <sistema@rioshospedagens.com.br>",
        reply_to: "rioslagoon@gmail.com",
        to: [para],
        subject: assunto,
        html,
        headers: { "List-Unsubscribe": `<${PREFERENCIAS_URL}>` },
      });
      if (!error) return { ok: true, id: (data as { id?: string } | null)?.id ?? null, erro: null };
      const texto = typeof error === "string" ? error : (error as { message?: string }).message || JSON.stringify(error);
      // o Resend limita os pedidos por segundo: espera e tenta mais uma vez
      if (tentativa === 0 && /rate|too many|429/i.test(texto)) {
        await pausa(1500);
        continue;
      }
      return { ok: false, id: null, erro: texto.slice(0, 500) };
    } catch (e) {
      return { ok: false, id: null, erro: `Falha ao enviar: ${(e as Error).message}`.slice(0, 500) };
    }
  }
  return { ok: false, id: null, erro: "O serviço de e-mail recusou por excesso de envios." };
}

async function mandarWhatsapp(modelo: string, telefone: string, nome: string | null, m: Mensagem): Promise<Resultado> {
  const chave = Deno.env.get("NOTIFICAR_KEY");
  if (!chave) return { ok: false, id: null, erro: "NOTIFICAR_KEY não configurada neste projeto." };
  const corpo =
    modelo === MODELO_IMAGEM
      ? {
          template: MODELO_IMAGEM,
          params: [primeiroNome(nome), cortar(m.titulo, 120), cortar(m.resumo, 600)],
          para: [telefone],
          cabecalho: { tipo: "image", link: m.capaUrl ?? CAPA_PADRAO },
        }
      : {
          template: MODELO_TEXTO,
          params: [primeiroNome(nome), cortar(`Novidade: ${m.titulo}`, 140), `${cortar(m.resumo, 520)} Veja no portal: ${m.link}`],
          para: [telefone],
        };
  try {
    const resp = await fetch(CENTRAL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-rios-key": chave },
      body: JSON.stringify(corpo),
    });
    const texto = await resp.text();
    let dados: any = null;
    try { dados = JSON.parse(texto); } catch { /* resposta não-JSON */ }
    const r = dados?.resultados?.[0];
    if (resp.ok && r?.ok) return { ok: true, id: r.id ?? null, erro: null };
    const erro = r?.erro || dados?.erro || dados?.error || `HTTP ${resp.status}: ${texto.slice(0, 300)}`;
    return { ok: false, id: null, erro: (typeof erro === "string" ? erro : JSON.stringify(erro)).slice(0, 500) };
  } catch (e) {
    return { ok: false, id: null, erro: `Falha de rede ao chamar a função central: ${(e as Error).message}` };
  }
}

async function modeloDoWhatsapp(admin: DB): Promise<string> {
  const { data } = await admin.from("system_config").select("value").eq("key", "novidades").maybeSingle();
  return (data?.value as { whatsapp_modelo?: string } | null)?.whatsapp_modelo === MODELO_IMAGEM ? MODELO_IMAGEM : MODELO_TEXTO;
}

/* -------------------------------------------------------------------------- */
/* Envio em segundo plano                                                      */
/* -------------------------------------------------------------------------- */

async function gravar(admin: DB, linha: Linha, r: Resultado) {
  const { error } = await admin
    .from("novidades_envios")
    .update({
      status: r.ok ? "enviado" : "falhou",
      message_id: r.id,
      erro: r.ok ? null : r.erro,
      enviado_em: r.ok ? new Date().toISOString() : null,
      tentativas: (linha.tentativas ?? 0) + 1,
    })
    .eq("id", linha.id);
  if (error) console.error(`[publicar-novidade] não gravou o envio ${linha.id}: ${error.message}`);
}

async function processarFila(admin: DB, novidade: Novidade, fila: Linha[], modeloWhats: string) {
  const emails = fila.filter((l) => l.canal === "email" && l.destino);
  const whats = fila.filter((l) => l.canal === "whatsapp" && l.destino);

  const filaDeEmail = async (m: Mensagem) => {
    if (emails.length === 0) return;
    const chave = Deno.env.get("RESEND_API_KEY");
    if (!chave) {
      for (const l of emails) await gravar(admin, l, { ok: false, id: null, erro: "RESEND_API_KEY não configurada." });
      return;
    }
    const resend = new Resend(chave);
    const modelo = (await getTemplate(admin, MODELO_EMAIL)) ?? EMAIL_RESERVA;
    for (const l of emails) {
      await gravar(admin, l, await mandarEmail(resend, modelo, m, l.destino!, l.owner_nome));
      await pausa(550); // o Resend aceita 2 pedidos por segundo
    }
  };

  const filaDeWhatsapp = async (m: Mensagem) => {
    for (const l of whats) {
      await gravar(admin, l, await mandarWhatsapp(modeloWhats, l.destino!, l.owner_nome, m));
      await pausa(250);
    }
  };

  try {
    // dentro do try: aconteça o que acontecer, a trava é solta no fim
    const m = await montarMensagem(admin, novidade);
    await Promise.all([filaDeEmail(m), filaDeWhatsapp(m)]);
  } catch (e) {
    console.error(`[publicar-novidade] envio interrompido em ${novidade.id}: ${(e as Error).message}`);
  } finally {
    const { error } = await admin.from("novidades").update({ envio_iniciado_em: null }).eq("id", novidade.id);
    if (error) console.error(`[publicar-novidade] não soltou a trava de ${novidade.id}: ${error.message}`);
  }
}

/* -------------------------------------------------------------------------- */
/* Pedido                                                                      */
/* -------------------------------------------------------------------------- */

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  const { autor, resposta } = await exigirPapel(req, ["admin", "agent"], corsHeaders);
  if (resposta) return resposta;

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Corpo inválido." }, 400); }

  const acao = String(body?.acao ?? "");
  const id = String(body?.id ?? "");
  if (!UUID.test(id)) return json({ error: "Publicação inválida." }, 400);
  const canais = {
    email: body?.canais?.email === true,
    whatsapp: body?.canais?.whatsapp === true,
    portal: body?.canais?.portal === true,
  };

  const admin: DB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const { data: novidade, error: erroNovidade } = await admin
    .from("novidades")
    .select("id, titulo, resumo, corpo, categoria, midias, capa, status")
    .eq("id", id)
    .maybeSingle();
  if (erroNovidade) return json({ error: `Não consegui ler a publicação: ${erroNovidade.message}` }, 500);
  if (!novidade) return json({ error: "Publicação não encontrada." }, 404);

  /* ------------------------------ teste ------------------------------ */
  if (acao === "teste") {
    if (!canais.email && !canais.whatsapp) return json({ error: "Escolha o e-mail, o WhatsApp ou os dois." }, 400);
    const { data: perfil } = await admin.from("profiles").select("name, email, phone").eq("id", autor!.id).maybeSingle();
    const m = await montarMensagem(admin, novidade as Novidade);
    const saida: Record<string, unknown> = {};

    if (canais.email) {
      const para = umaLinha(perfil?.email).toLowerCase();
      const chave = Deno.env.get("RESEND_API_KEY");
      if (!para) saida.email = { ok: false, erro: "A sua conta não tem e-mail." };
      else if (!chave) saida.email = { ok: false, erro: "RESEND_API_KEY não configurada." };
      else {
        const modelo = (await getTemplate(admin, MODELO_EMAIL)) ?? EMAIL_RESERVA;
        const r = await mandarEmail(new Resend(chave), modelo, m, para, perfil?.name ?? null);
        saida.email = { ok: r.ok, erro: r.erro, para };
      }
    }
    if (canais.whatsapp) {
      const telefone = soDigitos(body?.telefone) || soDigitos(perfil?.phone);
      if (telefone.length < 10 || telefone.length > 13) {
        saida.whatsapp = { ok: false, erro: "Informe o telefone com DDD para o teste." };
      } else {
        const modelo = await modeloDoWhatsapp(admin);
        const r = await mandarWhatsapp(modelo, telefone, perfil?.name ?? null, m);
        saida.whatsapp = { ok: r.ok, erro: r.erro, para: telefone, modelo };
      }
    }
    return json(saida);
  }

  if (acao !== "publicar") return json({ error: "Ação desconhecida." }, 400);
  if (novidade.status === "arquivada") return json({ error: "Esta publicação está arquivada. Tire do arquivo antes de publicar." }, 409);

  // Publica e pega a trava numa gravação só: dois cliques não disparam dois envios.
  const limite = new Date(Date.now() - TRAVA_MINUTOS * 60_000).toISOString();
  const { data: travada, error: erroTrava } = await admin
    .from("novidades")
    .update({ status: "publicada", envio_iniciado_em: new Date().toISOString() })
    .eq("id", id)
    .or(`envio_iniciado_em.is.null,envio_iniciado_em.lt.${limite}`)
    .select("id, titulo, resumo, corpo, categoria, midias, capa, status")
    .maybeSingle();
  if (erroTrava) return json({ error: `Não consegui publicar: ${erroTrava.message}` }, 500);
  if (!travada) return json({ error: "Já há um envio desta publicação em andamento. Aguarde terminar." }, 409);

  const soltar = () => admin.from("novidades").update({ envio_iniciado_em: null }).eq("id", id);

  try {
    const { data: destinatarios, error: erroDest } = await admin.rpc("novidades_destinatarios");
    if (erroDest) throw new Error(`Não consegui listar os proprietários: ${erroDest.message}`);
    const lista = (destinatarios ?? []) as Destinatario[];

    // Notificação do portal (e push do aplicativo): uma vez só por publicação.
    let portal = 0;
    if (canais.portal && lista.length > 0) {
      const { data: jaAvisou } = await admin
        .from("notifications")
        .select("id")
        .eq("entity_type", "novidade")
        .eq("entity_id", id)
        .limit(1);
      if (!jaAvisou || jaAvisou.length === 0) {
        const { error: erroNotif } = await admin.from("notifications").insert(
          lista.map((d) => ({
            owner_id: d.owner_id,
            title: "Novidade da RIOS",
            message: cortar(umaLinha(travada.titulo), 180),
            type: "novidade",
            link: `/novidades/${id}`,
            reference_url: `/novidades/${id}`,
            entity_type: "novidade",
            entity_id: id,
          })),
        );
        if (erroNotif) console.error(`[publicar-novidade] notificações do portal: ${erroNotif.message}`);
        else portal = lista.length;
      }
    }

    // Quem já recebeu por um canal não entra de novo na fila.
    const { data: anteriores, error: erroAnt } = await admin
      .from("novidades_envios")
      .select("owner_id, canal, status")
      .eq("novidade_id", id);
    if (erroAnt) throw new Error(`Não consegui ler os envios anteriores: ${erroAnt.message}`);
    const jaRecebeu = new Set((anteriores ?? []).filter((e) => e.status === "enviado").map((e) => `${e.owner_id}:${e.canal}`));

    const linhas: Array<Record<string, unknown>> = [];
    const resumo = { email: 0, whatsapp: 0, sem_destino: 0, nao_quer: 0, ja_enviados: 0 };
    for (const d of lista) {
      for (const canal of ["email", "whatsapp"] as const) {
        if (!canais[canal]) continue;
        if (jaRecebeu.has(`${d.owner_id}:${canal}`)) {
          resumo.ja_enviados++;
          continue;
        }
        const destino = canal === "email" ? d.email : d.telefone;
        const quer = canal === "email" ? d.quer_email : d.quer_whatsapp;
        const status = !quer ? "nao_quer" : !destino ? "sem_destino" : "pendente";
        if (status === "pendente") resumo[canal]++;
        else resumo[status]++;
        linhas.push({ novidade_id: id, owner_id: d.owner_id, owner_nome: d.nome, canal, destino: quer ? destino : null, status, erro: null });
      }
    }

    let fila: Linha[] = [];
    if (linhas.length > 0) {
      const { data: gravadas, error: erroFila } = await admin
        .from("novidades_envios")
        .upsert(linhas, { onConflict: "novidade_id,owner_id,canal" })
        .select("id, owner_id, owner_nome, canal, destino, status, tentativas");
      if (erroFila) throw new Error(`Não consegui montar a fila de envio: ${erroFila.message}`);
      fila = ((gravadas ?? []) as Linha[]).filter((l) => l.status === "pendente");
    }

    if (fila.length === 0) {
      await soltar();
    } else {
      const modeloWhats = await modeloDoWhatsapp(admin);
      const trabalho = processarFila(admin, travada as Novidade, fila, modeloWhats);
      if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(trabalho);
      else await trabalho;
    }

    return json({ ok: true, id, status: "publicada", fila: { email: resumo.email, whatsapp: resumo.whatsapp }, portal, ...resumo });
  } catch (e) {
    await soltar();
    return json({ error: (e as Error).message }, 500);
  }
});
