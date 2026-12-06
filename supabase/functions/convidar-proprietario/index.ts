// convidar-proprietario — cria (ou aprova) a conta de um proprietário e manda,
// pelo Resend, um convite para ele criar a própria senha. Nenhuma senha é
// definida pela equipe nem trafega por e-mail.
//
// Duas ações, no mesmo endpoint:
//
// { acao: "convidar", email, nome, telefone?, enviar_email? }
//   Só admin (JWT) ou servidor (header x-internal-token, token do Vault
//   conferido por public.verificar_token_interno).
//   - E-mail sem conta: cria o usuário com senha aleatória que ninguém conhece,
//     perfil `owner` aprovado.
//   - Conta `pending_owner`: aprova (vira `owner`). Conta `owner`: só reenvia.
//     Qualquer outro papel (equipe, faxineira) é recusado.
//   - enviar_email (padrão true): gera um código de uso único, válido por
//     14 dias, guardado só como hash em app_metadata.convite, e manda o e-mail
//     com o link /primeiro-acesso?c=<usuario>.<codigo>.
//
// { acao: "abrir", c }
//   Chamado pela página /primeiro-acesso (chave pública). Confere o código,
//   apaga-o (uso único) e devolve um link de recuperação do Supabase que leva a
//   /definir-senha. O link do Supabase vence em pouco tempo; por isso o e-mail
//   não o leva direto, e sim o código nosso, que vale 14 dias e só vira link
//   no clique (leitores de e-mail que abrem links sozinhos não o gastam: a
//   página só chama esta ação quando a pessoa aperta o botão).
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.1";
import { exigirPapel } from "../_shared/auth-guard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-token",
};

const PORTAL_URL = "https://portal.rioshospedagens.com.br";
const VALIDADE_DIAS = 14;

const BRAND_BLUE = "#0f3150";
const BRAND_BLUE_LIGHT = "#3a7ca8";
const BRAND_TERRA = "#d36b4d";
const TEXT_DARK = "#1a2332";
const TEXT_MID = "#4b5563";
const TEXT_MUTED = "#8a93a3";
const BORDER = "#e5e9f0";
const BG_PAGE = "#f5f7fb";
const BG_CARD = "#ffffff";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function escapeHtml(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function base64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256(texto: string): Promise<string> {
  const dig = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(dig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function iguais(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function htmlConvite(nome: string, email: string, link: string): string {
  const primeiro = nome.trim().split(/\s+/)[0] || "";
  return `<!DOCTYPE html>
<html lang="pt-BR"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Seu acesso ao portal RIOS</title>
</head>
<body style="margin:0;padding:0;background:${BG_PAGE};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${TEXT_DARK};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Crie sua senha e acompanhe seu imóvel no portal RIOS</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG_PAGE};padding:32px 16px;">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${BG_CARD};border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(15,49,80,0.06);">
      <tr><td style="background:${BRAND_BLUE};padding:36px 32px;text-align:center;">
        <div style="display:inline-block;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:8px;padding:6px 14px;margin-bottom:16px;">
          <span style="color:#fff;font-size:11px;font-weight:600;letter-spacing:0.18em;">RIOS HOSPEDAGENS</span>
        </div>
        <h1 style="margin:0;color:#fff;font-size:22px;font-weight:600;line-height:1.3;">Seu acesso ao portal do proprietário</h1>
        <div style="height:3px;width:48px;background:${BRAND_TERRA};margin:18px auto 0;border-radius:2px;"></div>
      </td></tr>
      <tr><td style="padding:32px 32px 8px;">
        <h2 style="margin:0 0 12px;color:${TEXT_DARK};font-size:19px;font-weight:600;">Olá${primeiro ? `, ${escapeHtml(primeiro)}` : ""}!</h2>
        <p style="margin:0 0 14px;color:${TEXT_MID};font-size:15px;line-height:1.6;">
          Criamos o seu acesso ao portal da RIOS. Lá você acompanha as reservas e os resultados do seu imóvel, as cobranças, as manutenções e os relatórios, tudo em um só lugar.
        </p>
        <p style="margin:0;color:${TEXT_MID};font-size:15px;line-height:1.6;">
          Para entrar, crie a sua senha pelo botão abaixo.
        </p>
      </td></tr>
      <tr><td style="padding:24px 32px 8px;text-align:center;">
        <a href="${link}" style="display:inline-block;background:${BRAND_TERRA};color:#fff;padding:14px 34px;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">Criar minha senha</a>
      </td></tr>
      <tr><td style="padding:20px 32px 8px;">
        <p style="margin:0 0 8px;color:${TEXT_MID};font-size:14px;line-height:1.6;">
          Seu login é o e-mail <strong>${escapeHtml(email)}</strong>. Depois de criar a senha, é só entrar em
          <a href="${PORTAL_URL}" style="color:${BRAND_BLUE_LIGHT};text-decoration:none;">portal.rioshospedagens.com.br</a>.
        </p>
        <p style="margin:0;color:${TEXT_MUTED};font-size:13px;line-height:1.6;">
          O botão vale por ${VALIDADE_DIAS} dias e funciona uma vez. Se ele não abrir mais, use "Esqueci minha senha" na tela de entrada do portal, com este mesmo e-mail.
        </p>
      </td></tr>
      <tr><td style="padding:20px 32px 28px;">
        <p style="margin:0;color:${TEXT_MUTED};font-size:13px;line-height:1.6;">
          Qualquer dúvida, é só responder este e-mail ou falar com a gente pelo WhatsApp.
        </p>
      </td></tr>
      <tr><td style="background:#f0f2f7;padding:24px 32px;text-align:center;border-top:1px solid ${BORDER};">
        <p style="margin:0 0 6px;color:${TEXT_DARK};font-size:13px;font-weight:600;">Equipe RIOS</p>
        <p style="margin:0;color:${TEXT_MUTED};font-size:12px;line-height:1.5;">Operação e Gestão de Hospedagens<br><a href="${PORTAL_URL}" style="color:${BRAND_BLUE_LIGHT};text-decoration:none;">portal.rioshospedagens.com.br</a></p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  const body = await req.json().catch(() => ({}));
  const acao = body?.acao ?? "convidar";

  // ---------------------------------------------------------------- abrir
  if (acao === "abrir") {
    const c = String(body?.c ?? "");
    const ponto = c.indexOf(".");
    const userId = ponto > 0 ? c.slice(0, ponto) : "";
    const codigo = ponto > 0 ? c.slice(ponto + 1) : "";
    const invalido = () =>
      json({ error: "Este convite não vale mais. Use \"Esqueci minha senha\" na tela de entrada." }, 410);
    if (!UUID.test(userId) || codigo.length < 20) return invalido();

    const { data, error } = await admin.auth.admin.getUserById(userId);
    const user = data?.user;
    if (error || !user?.email) return invalido();

    const convite = (user.app_metadata as Record<string, unknown>)?.convite as
      | { hash?: string; expira?: string }
      | null
      | undefined;
    if (!convite?.hash || !convite.expira) return invalido();
    if (!iguais(convite.hash, await sha256(codigo))) return invalido();
    if (Date.parse(convite.expira) < Date.now()) return invalido();

    // Uso único: apaga antes de gerar o link.
    const { error: limpaErr } = await admin.auth.admin.updateUserById(userId, {
      app_metadata: { convite: null },
    });
    if (limpaErr) {
      console.error("[convidar-proprietario] falha ao gastar o convite:", limpaErr.message);
      return json({ error: "Não foi possível abrir o convite agora. Tente de novo." }, 500);
    }

    const { data: link, error: linkErr } = await admin.auth.admin.generateLink({
      type: "recovery",
      email: user.email,
      options: { redirectTo: `${PORTAL_URL}/definir-senha` },
    });
    if (linkErr || !link?.properties?.action_link) {
      console.error("[convidar-proprietario] generateLink:", linkErr?.message);
      return json({ error: "Não foi possível abrir o convite agora. Tente de novo." }, 500);
    }
    console.log(`[convidar-proprietario] convite aberto user=${userId}`);
    return json({ link: link.properties.action_link });
  }

  if (acao !== "convidar") return json({ error: "Ação desconhecida." }, 400);

  // ------------------------------------------------------------- convidar
  let autorId: string | null = null;
  const interno = req.headers.get("x-internal-token");
  if (interno) {
    const { data: valido, error } = await admin.rpc("verificar_token_interno", { p_token: interno });
    if (error || valido !== true) return json({ error: "Não autorizado." }, 401);
  } else {
    const { autor, resposta } = await exigirPapel(req, ["admin"], corsHeaders);
    if (resposta) return resposta;
    autorId = autor!.id;
  }

  const email = String(body?.email ?? "").trim().toLowerCase();
  const nome = String(body?.nome ?? "").trim();
  const telefone = String(body?.telefone ?? "").replace(/[^\d+]/g, "") || null;
  const enviarEmail = body?.enviar_email !== false;

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "E-mail inválido." }, 400);
  if (nome.length < 2) return json({ error: "Informe o nome." }, 400);

  const { data: existente } = await admin
    .from("profiles")
    .select("id, role, status, phone")
    .ilike("email", email)
    .maybeSingle();

  let userId: string;
  let situacao: "criada" | "aprovada" | "ja_existia";

  if (existente) {
    if (!["owner", "pending_owner"].includes(existente.role)) {
      return json({ error: `Este e-mail pertence a uma conta de ${existente.role}; nada foi feito.` }, 409);
    }
    userId = existente.id;
    const mudancas: Record<string, unknown> = {};
    if (existente.role === "pending_owner" || existente.status !== "approved") {
      mudancas.role = "owner";
      mudancas.status = "approved";
    }
    if (!existente.phone && telefone) mudancas.phone = telefone;
    if (Object.keys(mudancas).length) {
      const { error } = await admin.from("profiles").update(mudancas).eq("id", userId);
      if (error) return json({ error: `Falha ao atualizar o perfil: ${error.message}` }, 500);
    }
    situacao = mudancas.role ? "aprovada" : "ja_existia";
  } else {
    // Senha aleatória que ninguém recebe: a pessoa cria a dela pelo convite.
    const senhaDescartavel = `${crypto.randomUUID()}${crypto.randomUUID()}`;
    const { data: criado, error: criaErr } = await admin.auth.admin.createUser({
      email,
      password: senhaDescartavel,
      email_confirm: true,
      user_metadata: { name: nome, phone: telefone },
    });
    if (criaErr || !criado?.user) {
      return json({ error: `Falha ao criar a conta: ${criaErr?.message ?? "sem usuário"}` }, 500);
    }
    userId = criado.user.id;
    const { error: perfilErr } = await admin
      .from("profiles")
      .update({ role: "owner", status: "approved", name: nome, phone: telefone, must_set_password: true })
      .eq("id", userId);
    if (perfilErr) {
      return json({ error: `Conta criada, mas o perfil falhou: ${perfilErr.message}`, user_id: userId }, 500);
    }
    situacao = "criada";
  }

  console.log(`[convidar-proprietario] ${situacao} user=${userId} por=${autorId ?? "interno"}`);

  if (!enviarEmail) return json({ ok: true, user_id: userId, conta: situacao, email: "nao_enviado" });

  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  const MAIL_FROM = Deno.env.get("MAIL_FROM") || "RIOS <onboarding@resend.dev>";
  if (!RESEND_API_KEY) {
    return json({ ok: false, user_id: userId, conta: situacao, email: "sem_resend" }, 500);
  }

  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const codigo = base64url(bytes);
  const expira = new Date(Date.now() + VALIDADE_DIAS * 86400_000).toISOString();
  const { error: metaErr } = await admin.auth.admin.updateUserById(userId, {
    app_metadata: { convite: { hash: await sha256(codigo), expira, criado_por: autorId } },
  });
  if (metaErr) {
    return json({ ok: false, user_id: userId, conta: situacao, email: "falhou", erro: metaErr.message }, 500);
  }

  const link = `${PORTAL_URL}/primeiro-acesso?c=${userId}.${codigo}`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: [email],
      subject: "Seu acesso ao portal RIOS",
      html: htmlConvite(nome, email, link),
    }),
  });
  const resposta = await res.text();
  if (!res.ok) {
    console.error(`[convidar-proprietario] Resend ${res.status}: ${resposta}`);
    return json({ ok: false, user_id: userId, conta: situacao, email: "falhou", erro: resposta.slice(0, 300) }, 502);
  }
  let resendId: string | null = null;
  try { resendId = JSON.parse(resposta)?.id ?? null; } catch { /* corpo sem JSON */ }
  console.log(`[convidar-proprietario] e-mail enviado user=${userId} resend=${resendId}`);
  return json({ ok: true, user_id: userId, conta: situacao, email: "enviado", resend_id: resendId, expira });
});
