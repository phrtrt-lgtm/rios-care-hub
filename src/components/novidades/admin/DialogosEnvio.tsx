import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, CheckCircle2, Loader2, Mail, MessageCircle, RotateCw, Search, Send, Users, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Etiqueta } from "@/components/painel/Etiqueta";
import {
  CHAVES_NOVIDADES,
  contarDestinatarios,
  publicarNovidade,
  salvarModeloWhatsapp,
  testarNovidade,
  useDestinatarios,
  useEnviosDaNovidade,
  useModeloWhatsapp,
  useSalvarPreferencias,
  type CanaisDeAviso,
  type Destinatario,
  type EnvioNovidade,
  type ResultadoTeste,
} from "@/hooks/useNovidades";
import {
  CAPA_PADRAO,
  MODELO_WHATSAPP_IMAGEM,
  STATUS_ENVIO,
  categoriaDe,
  miniaturaDaCapa,
  primeiroNomeDe,
  resumoAutomatico,
  type ModeloWhatsapp,
  type NovidadeDaEquipe,
} from "@/lib/novidades";

/** A frase que vai no aviso, pela mesma regra da function `publicar-novidade`. */
const chamadaDoAviso = (n: Pick<NovidadeDaEquipe, "resumo" | "corpo">) =>
  n.resumo.replace(/\s+/g, " ").trim() || resumoAutomatico(n.corpo, 240) || "Abra o portal para ver.";

const erroEmTexto = (e: unknown) => (e instanceof Error ? e.message : "Não deu certo. Tente de novo.");

/* -------------------------------------------------------------------------- */
/* Publicar                                                                    */
/* -------------------------------------------------------------------------- */

function LinhaCanal({
  id,
  icone,
  titulo,
  detalhe,
  marcado,
  onMudar,
  children,
}: {
  id: string;
  icone: React.ReactNode;
  titulo: string;
  detalhe: string;
  marcado: boolean;
  onMudar: (v: boolean) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("rounded-xl border p-3 transition-colors", marcado ? "border-primary/30 bg-primary/5" : "bg-card")}>
      <label htmlFor={id} className="flex cursor-pointer items-center gap-3">
        <Checkbox id={id} checked={marcado} onCheckedChange={(v) => onMudar(v === true)} />
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", marcado ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")} aria-hidden="true">
          {icone}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-foreground">{titulo}</span>
          <span className="block text-xs text-muted-foreground">{detalhe}</span>
        </span>
      </label>
      {marcado && children}
    </div>
  );
}

function PreviaDosAvisos({ novidade, modelo }: { novidade: NovidadeDaEquipe; modelo: ModeloWhatsapp }) {
  const capa = miniaturaDaCapa(novidade);
  const chamada = chamadaDoAviso(novidade);
  const temVideo = novidade.midias.some((m) => m.tipo === "video");
  const link = `portal.rioshospedagens.com.br/novidades/…`;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl bg-muted p-3">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">E-mail</p>
        <div className="overflow-hidden rounded-lg bg-card shadow-sm">
          <p className="border-b px-3 py-2 text-xs text-muted-foreground">
            Assunto: <span className="font-medium text-foreground">Novidade da RIOS: {novidade.titulo}</span>
          </p>
          <p className="bg-secondary px-3 py-2 text-xs font-bold text-secondary-foreground">Rios • Novidades</p>
          {capa && <img src={capa} alt="" className="aspect-[16/9] w-full object-cover" />}
          <div className="space-y-1.5 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-primary">{categoriaDe(novidade.categoria).rotulo}</p>
            <p className="text-sm font-bold leading-snug text-foreground">{novidade.titulo}</p>
            <p className="text-xs text-muted-foreground">Olá, Maria.</p>
            <p className="line-clamp-4 text-xs text-foreground/80">{chamada}</p>
            <span className="mt-1 inline-block rounded-md bg-primary px-2.5 py-1.5 text-[11px] font-bold text-primary-foreground">{temVideo ? "Assistir no portal" : "Ler no portal"}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-muted p-3">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">WhatsApp</p>
        {modelo === "novidade_rios" ? (
          <div className="overflow-hidden rounded-lg bg-card shadow-sm">
            {/* sem foto na publicação, o WhatsApp leva a capa padrão (a mesma que a function manda) */}
            <img src={capa ?? CAPA_PADRAO} alt="" className="aspect-[16/9] w-full bg-secondary object-cover" />
            <p className="whitespace-pre-line p-3 text-xs text-foreground">
              {MODELO_WHATSAPP_IMAGEM.join("\n\n").replace("{{1}}", "Maria").replace("*{{2}}*", novidade.titulo).replace("{{3}}", chamada)}
            </p>
            <p className="border-t px-3 py-2 text-center text-xs font-semibold text-info">Ler no portal</p>
          </div>
        ) : (
          <div className="rounded-lg bg-card p-3 shadow-sm">
            <dl className="space-y-1.5 text-xs">
              <div>
                <dt className="text-muted-foreground">Nome</dt>
                <dd className="font-medium text-foreground">Maria</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Assunto</dt>
                <dd className="font-medium text-foreground">Novidade: {novidade.titulo}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Mensagem</dt>
                <dd className="line-clamp-5 text-foreground/80">
                  {chamada} Veja no portal: {link}
                </dd>
              </div>
            </dl>
            <p className="mt-2 border-t pt-2 text-[11px] text-muted-foreground">Vai no modelo de aviso da RIOS que a Meta já aprovou. O teste mostra a mensagem como chega.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function DialogoPublicar({
  novidade,
  aberto,
  onFechar,
  onPublicada,
  onVerDestinatarios,
}: {
  novidade: NovidadeDaEquipe | null;
  aberto: boolean;
  onFechar: () => void;
  onPublicada: (id: string) => void;
  onVerDestinatarios: () => void;
}) {
  const { profile } = useAuth();
  const qc = useQueryClient();
  const destinatarios = useDestinatarios(aberto);
  const modeloSalvo = useModeloWhatsapp(aberto);
  const contagem = contarDestinatarios(destinatarios.data);
  const [canais, setCanais] = useState<CanaisDeAviso>({ portal: true, email: true, whatsapp: true });
  const [modelo, setModelo] = useState<ModeloWhatsapp>("notificacao_rios");
  const [telefone, setTelefone] = useState("");
  const [testando, setTestando] = useState(false);
  const [teste, setTeste] = useState<ResultadoTeste | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [publicando, setPublicando] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setCanais({ portal: true, email: true, whatsapp: true });
    setTeste(null);
    setConfirmando(false);
    setTelefone(String(profile?.phone ?? ""));
  }, [aberto, profile?.phone]);

  useEffect(() => {
    if (modeloSalvo.data) setModelo(modeloSalvo.data);
  }, [modeloSalvo.data]);

  if (!novidade) return null;

  const jaPublicada = novidade.status === "publicada";
  const avisaAlguem = canais.portal || canais.email || canais.whatsapp;
  const ocupado = testando || publicando;

  const trocarModelo = async (novo: ModeloWhatsapp) => {
    const anterior = modelo;
    setModelo(novo);
    try {
      await salvarModeloWhatsapp(novo);
      qc.setQueryData(CHAVES_NOVIDADES.config, novo);
    } catch (e) {
      setModelo(anterior);
      toast.error(`Não deu para trocar o formato: ${erroEmTexto(e)}`);
    }
  };

  const testar = async () => {
    if (!canais.email && !canais.whatsapp) {
      toast.error("Marque o e-mail ou o WhatsApp para testar.");
      return;
    }
    setTestando(true);
    setTeste(null);
    try {
      setTeste(await testarNovidade(novidade.id, { email: canais.email, whatsapp: canais.whatsapp }, telefone));
    } catch (e) {
      toast.error(erroEmTexto(e));
    } finally {
      setTestando(false);
    }
  };

  const publicar = async () => {
    setPublicando(true);
    try {
      const r = await publicarNovidade(novidade.id, canais);
      const partes = [
        r.fila.email > 0 && `${r.fila.email} e-mail${r.fila.email === 1 ? "" : "s"}`,
        r.fila.whatsapp > 0 && `${r.fila.whatsapp} WhatsApp`,
      ].filter(Boolean);
      toast.success(partes.length > 0 ? `Publicada. Saindo agora: ${partes.join(" e ")}.` : jaPublicada ? "Nada novo a enviar: todos já tinham recebido." : "Publicada no feed.");
      await qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.painel });
      void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.feed });
      void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.naoLidas });
      void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.envios(novidade.id) });
      onPublicada(novidade.id);
    } catch (e) {
      toast.error(erroEmTexto(e));
      setConfirmando(false);
    } finally {
      setPublicando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={(a) => !a && !ocupado && onFechar()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{jaPublicada ? "Avisar os proprietários" : "Publicar e avisar"}</DialogTitle>
          <DialogDescription>
            {jaPublicada
              ? "Esta novidade já está no feed. Quem já recebeu por um canal não recebe de novo."
              : "A novidade entra no feed de todos os proprietários. Escolha por onde eles são avisados."}
          </DialogDescription>
        </DialogHeader>

        <p className="truncate rounded-lg bg-muted px-3 py-2 text-sm font-medium text-foreground">{novidade.titulo}</p>

        <div className="space-y-2">
          <LinhaCanal
            id="canal-portal"
            icone={<Bell className="h-4 w-4" />}
            titulo="Portal e aplicativo"
            detalhe={destinatarios.isLoading ? "Contando…" : `${contagem.total} proprietários veem a notificação; quem tem o aplicativo recebe o aviso no celular.`}
            marcado={canais.portal}
            onMudar={(v) => setCanais((c) => ({ ...c, portal: v }))}
          />
          <LinhaCanal
            id="canal-email"
            icone={<Mail className="h-4 w-4" />}
            titulo="E-mail"
            detalhe={
              destinatarios.isLoading
                ? "Contando…"
                : `${contagem.email} de ${contagem.total} recebem${contagem.naoQueremEmail > 0 ? ` · ${contagem.naoQueremEmail} ${contagem.naoQueremEmail === 1 ? "pediu" : "pediram"} para não receber` : ""}.`
            }
            marcado={canais.email}
            onMudar={(v) => setCanais((c) => ({ ...c, email: v }))}
          />
          <LinhaCanal
            id="canal-whatsapp"
            icone={<MessageCircle className="h-4 w-4" />}
            titulo="WhatsApp"
            detalhe={
              destinatarios.isLoading
                ? "Contando…"
                : `${contagem.whatsapp} de ${contagem.total} recebem${contagem.semTelefone > 0 ? ` · ${contagem.semTelefone} sem telefone` : ""}${contagem.naoQueremWhatsapp > 0 ? ` · ${contagem.naoQueremWhatsapp} ${contagem.naoQueremWhatsapp === 1 ? "pediu" : "pediram"} para não receber` : ""}.`
            }
            marcado={canais.whatsapp}
            onMudar={(v) => setCanais((c) => ({ ...c, whatsapp: v }))}
          >
            <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Formato do WhatsApp">
              {(
                [
                  ["notificacao_rios", "Texto com o link", "Modelo de aviso da RIOS, já aprovado na Meta."],
                  ["novidade_rios", "Com a foto de capa", "Mais bonito. Só funciona depois que o modelo novidade_rios for aprovado na Meta."],
                ] as const
              ).map(([valor, rotulo, explicacao]) => (
                <button
                  key={valor}
                  type="button"
                  role="radio"
                  aria-checked={modelo === valor}
                  onClick={() => modelo !== valor && void trocarModelo(valor)}
                  className={cn(
                    "rounded-lg border bg-card p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    modelo === valor ? "border-primary ring-1 ring-primary" : "hover:bg-muted/60",
                  )}
                >
                  <span className="block text-xs font-semibold text-foreground">{rotulo}</span>
                  <span className="block text-[11px] leading-snug text-muted-foreground">{explicacao}</span>
                </button>
              ))}
            </div>
          </LinhaCanal>
          <button type="button" onClick={onVerDestinatarios} className="text-xs font-semibold text-primary hover:underline">
            Ver quem recebe e mudar por proprietário
          </button>
        </div>

        {(canais.email || canais.whatsapp) && (
          <>
            <PreviaDosAvisos novidade={novidade} modelo={modelo} />

            <div className="rounded-xl border bg-card p-3">
              <p className="text-sm font-medium text-foreground">Testar antes</p>
              <p className="text-xs text-muted-foreground">
                Só você recebe: o e-mail vai para o endereço da sua conta{canais.whatsapp ? " e o WhatsApp para o número abaixo" : ""}.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {canais.whatsapp && (
                  <Input value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="WhatsApp com DDD" inputMode="tel" aria-label="WhatsApp para o teste" className="h-9 w-48" />
                )}
                <Button type="button" variant="outline" size="sm" onClick={testar} disabled={ocupado}>
                  {testando ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />}
                  Enviar teste para mim
                </Button>
              </div>
              {teste && (
                <ul className="mt-2 space-y-1 text-xs">
                  {teste.email && <LinhaTeste canal="E-mail" r={teste.email} />}
                  {teste.whatsapp && <LinhaTeste canal="WhatsApp" r={teste.whatsapp} />}
                </ul>
              )}
            </div>
          </>
        )}

        {/* o rodapé acompanha a rolagem: publicar fica sempre à vista */}
        <DialogFooter className="sticky -bottom-6 z-10 -mx-6 -mb-6 gap-2 border-t bg-background px-6 py-4 sm:gap-2">
          {confirmando ? (
            <>
              <p className="mr-auto self-center text-sm text-foreground">
                {canais.email || canais.whatsapp ? (
                  <>
                    Saem agora{" "}
                    <strong>
                      {[canais.email && `${contagem.email} e-mails`, canais.whatsapp && `${contagem.whatsapp} WhatsApps`].filter(Boolean).join(" e ")}
                    </strong>
                    . Não dá para desfazer.
                  </>
                ) : (
                  "Confirma a publicação?"
                )}
              </p>
              <Button variant="outline" onClick={() => setConfirmando(false)} disabled={publicando}>
                Voltar
              </Button>
              <Button onClick={publicar} disabled={publicando}>
                {publicando && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Confirmar e enviar
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={onFechar} disabled={ocupado}>
                Cancelar
              </Button>
              <Button onClick={() => setConfirmando(true)} disabled={ocupado || destinatarios.isLoading || (jaPublicada && !avisaAlguem)}>
                {jaPublicada ? "Avisar" : avisaAlguem ? "Publicar e avisar" : "Publicar sem avisar"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function LinhaTeste({ canal, r }: { canal: string; r: { ok: boolean; erro: string | null; para?: string } }) {
  return (
    <li className={cn("flex items-start gap-1.5", r.ok ? "text-success" : "text-destructive")}>
      {r.ok ? <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <XCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>
        {canal}: {r.ok ? `enviado${r.para ? ` para ${r.para}` : ""}` : r.erro || "não saiu"}
      </span>
    </li>
  );
}

/* -------------------------------------------------------------------------- */
/* Acompanhar os envios                                                        */
/* -------------------------------------------------------------------------- */

function contar(envios: EnvioNovidade[], canal: "email" | "whatsapp") {
  const doCanal = envios.filter((e) => e.canal === canal);
  const de = (s: string) => doCanal.filter((e) => e.status === s).length;
  return { linhas: doCanal.length, enviado: de("enviado"), falhou: de("falhou"), pendente: de("pendente"), fora: de("sem_destino") + de("nao_quer") };
}

function ResumoDoCanal({ icone, titulo, n }: { icone: React.ReactNode; titulo: string; n: ReturnType<typeof contar> }) {
  const alvo = n.enviado + n.falhou + n.pendente;
  const fracao = alvo > 0 ? (n.enviado + n.falhou) / alvo : 1;
  return (
    <div className="rounded-xl border bg-card p-3">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <span className="text-muted-foreground" aria-hidden="true">
          {icone}
        </span>
        {titulo}
        {n.pendente > 0 && <Loader2 className="ml-auto h-4 w-4 animate-spin text-info" aria-label="Enviando" />}
      </div>
      {n.linhas === 0 ? (
        <p className="mt-1 text-xs text-muted-foreground">Não foi usado nesta publicação.</p>
      ) : (
        <>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
            {n.enviado}
            <span className="text-sm font-normal text-muted-foreground"> de {alvo} enviados</span>
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className={cn("h-full rounded-full transition-[width] duration-500", n.falhou > 0 && n.pendente === 0 ? "bg-warning" : "bg-success")} style={{ width: `${Math.round(fracao * 100)}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {[n.pendente > 0 && `${n.pendente} na fila`, n.falhou > 0 && `${n.falhou} ${n.falhou === 1 ? "falhou" : "falharam"}`, n.fora > 0 && `${n.fora} fora (sem contato ou não quer)`]
              .filter(Boolean)
              .join(" · ") || "Todos receberam."}
          </p>
        </>
      )}
    </div>
  );
}

export function PainelEnvios({
  novidade,
  aberto,
  onFechar,
  onAvisar,
}: {
  novidade: NovidadeDaEquipe | null;
  aberto: boolean;
  onFechar: () => void;
  /** Abre o diálogo de aviso (publicação que saiu sem e-mail nem WhatsApp) */
  onAvisar: (id: string) => void;
}) {
  const qc = useQueryClient();
  const envios = useEnviosDaNovidade(aberto ? (novidade?.id ?? null) : null);
  const [filtro, setFiltro] = useState<"todos" | "falhou" | "pendente">("todos");
  const [retomando, setRetomando] = useState(false);

  useEffect(() => {
    if (aberto) setFiltro("todos");
  }, [aberto, novidade?.id]);

  const lista = useMemo(() => envios.data ?? [], [envios.data]);
  const email = contar(lista, "email");
  const whatsapp = contar(lista, "whatsapp");
  const pendentes = email.pendente + whatsapp.pendente;
  const falhas = email.falhou + whatsapp.falhou;

  // Terminou de enviar: os números da lista de publicações mudaram.
  useEffect(() => {
    if (aberto && pendentes === 0 && lista.length > 0) void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.painel });
  }, [aberto, pendentes, lista.length, qc]);

  const porPessoa = useMemo(() => {
    const mapa = new Map<string, { nome: string; email?: EnvioNovidade; whatsapp?: EnvioNovidade }>();
    for (const e of lista) {
      const pessoa = mapa.get(e.owner_id) ?? { nome: e.owner_nome ?? "Proprietário" };
      pessoa[e.canal] = e;
      mapa.set(e.owner_id, pessoa);
    }
    return [...mapa.values()]
      .filter((p) => filtro === "todos" || p.email?.status === filtro || p.whatsapp?.status === filtro)
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }, [lista, filtro]);

  if (!novidade) return null;

  // A trava do envio dura 10 minutos: fila parada além disso é envio que morreu no meio.
  const travaVencida = !novidade.envio_iniciado_em || Date.now() - new Date(novidade.envio_iniciado_em).getTime() > 10 * 60_000;
  // Com o envio rodando não há o que retomar: a function recusaria.
  const podeRetomar = travaVencida && (falhas > 0 || pendentes > 0);

  const retomar = async () => {
    setRetomando(true);
    try {
      const r = await publicarNovidade(novidade.id, { portal: false, email: email.linhas > 0, whatsapp: whatsapp.linhas > 0 });
      const total = r.fila.email + r.fila.whatsapp;
      toast.success(total > 0 ? `Tentando de novo ${total} ${total === 1 ? "envio" : "envios"}.` : "Nada a reenviar.");
      // primeiro a trava nova da publicação, depois a fila: senão a tela diria que o envio parou
      await qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.painel });
      await envios.refetch();
    } catch (e) {
      toast.error(erroEmTexto(e));
    } finally {
      setRetomando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={(a) => !a && onFechar()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Avisos desta publicação</DialogTitle>
          <DialogDescription className="truncate">{novidade.titulo}</DialogDescription>
        </DialogHeader>

        {envios.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : lista.length === 0 ? (
          <EmptyState
            icon={<Send className="h-5 w-5" />}
            title="Saiu sem aviso por e-mail ou WhatsApp"
            description="A publicação está no feed. Se quiser, avise os proprietários agora."
            action={<Button onClick={() => onAvisar(novidade.id)}>Avisar os proprietários</Button>}
            className="py-8"
          />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <ResumoDoCanal icone={<Mail className="h-4 w-4" />} titulo="E-mail" n={email} />
              <ResumoDoCanal icone={<MessageCircle className="h-4 w-4" />} titulo="WhatsApp" n={whatsapp} />
            </div>

            {pendentes > 0 && !travaVencida && <p className="text-xs text-muted-foreground">Enviando um por um. Pode fechar esta janela: o envio continua no servidor.</p>}
            {pendentes > 0 && travaVencida && <p className="text-xs font-medium text-warning">O envio parou no meio. Use "Tentar de novo" para mandar a quem ficou na fila.</p>}

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ["todos", "Todos", undefined],
                  ["falhou", "Falharam", falhas],
                  ["pendente", "Na fila", pendentes],
                ] as const
              ).map(([valor, rotulo, numero]) => (
                <button
                  key={valor}
                  type="button"
                  aria-pressed={filtro === valor}
                  onClick={() => setFiltro(valor)}
                  className={cn(
                    "inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    filtro === valor ? "border-transparent bg-foreground text-background" : "border-border/70 text-muted-foreground hover:bg-muted",
                  )}
                >
                  {rotulo}
                  {numero != null && numero > 0 && <span className="tabular-nums">{numero}</span>}
                </button>
              ))}
            </div>

            <ul className="max-h-64 divide-y overflow-y-auto rounded-xl border">
              {porPessoa.length === 0 && <li className="p-4 text-center text-xs text-muted-foreground">Ninguém nesta situação.</li>}
              {porPessoa.map((p, i) => {
                const erro = (p.email?.status === "falhou" && p.email.erro) || (p.whatsapp?.status === "falhou" && p.whatsapp.erro) || null;
                return (
                  <li key={`${p.nome}-${i}`} className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-sm text-foreground">{p.nome}</span>
                      {(["email", "whatsapp"] as const).map((canal) => {
                        const e = p[canal];
                        if (!e) return null;
                        const s = STATUS_ENVIO[e.status] ?? { rotulo: e.status, tom: "neutral" as const };
                        return (
                          <Etiqueta key={canal} tom={s.tom} icone={canal === "email" ? <Mail /> : <MessageCircle />} title={e.erro ?? e.destino ?? undefined}>
                            {s.rotulo}
                          </Etiqueta>
                        );
                      })}
                    </div>
                    {erro && <p className="mt-0.5 line-clamp-2 text-[11px] text-destructive">{erro}</p>}
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <DialogFooter className="gap-2 sm:gap-2">
          {podeRetomar && (
            <Button variant="outline" onClick={retomar} disabled={retomando}>
              {retomando ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RotateCw className="mr-1.5 h-4 w-4" />}
              Tentar de novo os que faltam
            </Button>
          )}
          <Button onClick={onFechar}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* Quem recebe                                                                 */
/* -------------------------------------------------------------------------- */

export function DialogoDestinatarios({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  const qc = useQueryClient();
  const destinatarios = useDestinatarios(aberto);
  const salvar = useSalvarPreferencias();
  const [busca, setBusca] = useState("");
  const contagem = contarDestinatarios(destinatarios.data);

  useEffect(() => {
    if (aberto) setBusca("");
  }, [aberto]);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    const todos = [...(destinatarios.data ?? [])].sort((a, b) => (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR"));
    if (!termo) return todos;
    return todos.filter((d) => `${d.nome ?? ""} ${d.email ?? ""} ${d.telefone ?? ""}`.toLocaleLowerCase("pt-BR").includes(termo));
  }, [destinatarios.data, busca]);

  const mudar = (d: Destinatario, campo: "quer_email" | "quer_whatsapp", valor: boolean) => {
    const novo = { ...d, [campo]: valor };
    const antes = qc.getQueryData<Destinatario[]>(CHAVES_NOVIDADES.destinatarios);
    qc.setQueryData<Destinatario[]>(CHAVES_NOVIDADES.destinatarios, (a) => a?.map((x) => (x.owner_id === d.owner_id ? novo : x)));
    salvar.mutate(
      { email: novo.quer_email, whatsapp: novo.quer_whatsapp, userId: d.owner_id },
      {
        onError: (e) => {
          qc.setQueryData(CHAVES_NOVIDADES.destinatarios, antes);
          toast.error(`Não deu para mudar o aviso de ${primeiroNomeDe(d.nome) || "este proprietário"}: ${erroEmTexto(e)}`);
        },
      },
    );
  };

  return (
    <Dialog open={aberto} onOpenChange={(a) => !a && onFechar()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Quem recebe os avisos</DialogTitle>
          <DialogDescription>
            {destinatarios.isLoading
              ? "Carregando os proprietários…"
              : `${contagem.total} proprietários · ${contagem.email} recebem e-mail · ${contagem.whatsapp} recebem WhatsApp${contagem.semTelefone > 0 ? ` · ${contagem.semTelefone} sem telefone no cadastro` : ""}.`}
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, e-mail ou telefone" className="pl-9" aria-label="Buscar proprietário" />
        </div>

        {destinatarios.isLoading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : destinatarios.isError ? (
          <EmptyState icon={<Users className="h-5 w-5" />} title="Não deu para carregar os proprietários" description="Tente abrir de novo em instantes." className="py-8" />
        ) : (
          <ul className="max-h-[50vh] divide-y overflow-y-auto rounded-xl border">
            {visiveis.length === 0 && <li className="p-4 text-center text-xs text-muted-foreground">Ninguém com esse nome.</li>}
            {visiveis.map((d) => (
              <li key={d.owner_id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-3 py-2.5">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="truncate text-sm font-medium text-foreground">{d.nome || "Sem nome"}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {d.email || "sem e-mail"} · {d.telefone || "sem telefone"}
                  </p>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  E-mail
                  <Switch checked={d.quer_email && !!d.email} disabled={!d.email} onCheckedChange={(v) => mudar(d, "quer_email", v)} aria-label={`E-mail para ${d.nome ?? "proprietário"}`} />
                </label>
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  WhatsApp
                  <Switch
                    checked={d.quer_whatsapp && !!d.telefone}
                    disabled={!d.telefone}
                    onCheckedChange={(v) => mudar(d, "quer_whatsapp", v)}
                    aria-label={`WhatsApp para ${d.nome ?? "proprietário"}`}
                  />
                </label>
              </li>
            ))}
          </ul>
        )}

        <DialogFooter>
          <Button onClick={onFechar}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
