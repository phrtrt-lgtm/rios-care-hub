import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, ChevronDown, Film, Loader2, Search, Send, Upload, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CabecalhoPagina, PaginaInterna } from "@/components/painel/PaginaInterna";
import { Etiqueta } from "@/components/painel/Etiqueta";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionSkeleton } from "@/components/ui/section-skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { descreverErroDaFunction } from "@/lib/erroFunction";
import { cn } from "@/lib/utils";
import {
  BUCKET_VIDEOS,
  LIMITE_TEXTO,
  LIMITE_VIDEO_BYTES,
  MODELO_RODAPE,
  PASTA_WHATSAPP,
  STATUS_ENVIO,
  corpoDaMensagem,
  formatarTamanho,
  semTipos,
  telefoneValido,
  urlPublicaVideo,
  type StatusEnvio,
} from "@/lib/videoWhatsapp";

type ArquivoVideo = { caminho: string; nome: string; tamanho: number };
type Proprietario = { id: string; name: string | null; phone: string | null; imoveis: string[] };
type EnvioLinha = { id: string; nome: string | null; telefone: string | null; status: StatusEnvio; erro: string | null };
type Historico = {
  id: string;
  titulo: string;
  texto: string;
  video_path: string;
  teste: boolean;
  total: number;
  criado_por_nome: string | null;
  created_at: string;
  whatsapp_videos_envios: EnvioLinha[];
};

/** Vídeos MP4 do bucket público `videos` (raiz e pasta whatsapp/). */
async function listarVideos(): Promise<ArquivoVideo[]> {
  const pastas = ["", PASTA_WHATSAPP];
  const listas = await Promise.all(
    pastas.map((p) =>
      supabase.storage.from(BUCKET_VIDEOS).list(p, { limit: 200, sortBy: { column: "created_at", order: "desc" } }),
    ),
  );
  const saida: ArquivoVideo[] = [];
  listas.forEach(({ data }, i) => {
    for (const o of data ?? []) {
      if (!o.name.toLowerCase().endsWith(".mp4")) continue;
      saida.push({
        caminho: pastas[i] ? `${pastas[i]}/${o.name}` : o.name,
        nome: o.name,
        tamanho: Number((o.metadata as { size?: number } | null)?.size ?? 0),
      });
    }
  });
  return saida;
}

async function listarProprietarios(): Promise<Proprietario[]> {
  const [{ data: perfis, error }, { data: imoveis }] = await Promise.all([
    supabase.from("profiles").select("id, name, phone").eq("role", "owner").order("name"),
    supabase.from("properties").select("name, owner_id"),
  ]);
  if (error) throw error;
  const porDono = new Map<string, string[]>();
  for (const p of imoveis ?? []) {
    if (!p.owner_id) continue;
    porDono.set(p.owner_id, [...(porDono.get(p.owner_id) ?? []), p.name]);
  }
  return (perfis ?? []).map((p) => ({ ...p, imoveis: (porDono.get(p.id) ?? []).sort() }));
}

async function listarHistorico(): Promise<Historico[]> {
  const { data, error } = await semTipos()
    .from("whatsapp_videos")
    .select("id, titulo, texto, video_path, teste, total, criado_por_nome, created_at, whatsapp_videos_envios(id, nome, telefone, status, erro)")
    .order("created_at", { ascending: false })
    .limit(30);
  if (error) throw error;
  return (data ?? []) as Historico[];
}

export default function AdminVideosWhatsapp() {
  const qc = useQueryClient();
  const videos = useQuery({ queryKey: ["videos-whatsapp", "arquivos"], queryFn: listarVideos });
  const donos = useQuery({ queryKey: ["videos-whatsapp", "proprietarios"], queryFn: listarProprietarios });
  const historico = useQuery({ queryKey: ["videos-whatsapp", "historico"], queryFn: listarHistorico });

  const [video, setVideo] = useState<ArquivoVideo | null>(null);
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [busca, setBusca] = useState("");
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const [telefoneTeste, setTelefoneTeste] = useState("");
  const [enviandoTeste, setEnviandoTeste] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [subindo, setSubindo] = useState(false);
  const [aberto, setAberto] = useState<string | null>(null);
  const entradaArquivo = useRef<HTMLInputElement>(null);

  const comTelefone = useMemo(() => (donos.data ?? []).filter((d) => telefoneValido(d.phone)), [donos.data]);
  const filtrados = useMemo(() => {
    const t = busca.trim().toLocaleLowerCase("pt-BR");
    if (!t) return donos.data ?? [];
    return (donos.data ?? []).filter((d) =>
      [d.name ?? "", ...d.imoveis].some((s) => s.toLocaleLowerCase("pt-BR").includes(t)),
    );
  }, [donos.data, busca]);

  const videoGrandeDemais = !!video && video.tamanho > LIMITE_VIDEO_BYTES;
  const prontoParaEnviar = !!video && !videoGrandeDemais && texto.trim().length > 0;
  const nomeExemplo = donos.data?.find((d) => selecionados.has(d.id))?.name ?? "Maria";

  const alternar = (id: string) =>
    setSelecionados((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const marcarTodos = () => setSelecionados(new Set(comTelefone.map((d) => d.id)));
  const limpar = () => setSelecionados(new Set());

  async function subirVideo(arquivo: File) {
    if (arquivo.type !== "video/mp4") {
      toast.error("Use um arquivo MP4.");
      return;
    }
    if (arquivo.size > LIMITE_VIDEO_BYTES) {
      toast.error(`O vídeo tem ${formatarTamanho(arquivo.size)}; a Meta aceita até 16 MB.`);
      return;
    }
    setSubindo(true);
    const base = arquivo.name.replace(/\.[^.]+$/, "").normalize("NFD").replace(/[^\w-]+/g, "-").slice(0, 60);
    const caminho = `${PASTA_WHATSAPP}/${new Date().toISOString().slice(0, 10)}-${base || "video"}.mp4`;
    const { error } = await supabase.storage
      .from(BUCKET_VIDEOS)
      .upload(caminho, arquivo, { contentType: "video/mp4", upsert: false });
    setSubindo(false);
    if (error) {
      toast.error(`Não consegui enviar o vídeo: ${error.message}`);
      return;
    }
    const novo = { caminho, nome: caminho.split("/").pop()!, tamanho: arquivo.size };
    setVideo(novo);
    qc.invalidateQueries({ queryKey: ["videos-whatsapp", "arquivos"] });
    toast.success("Vídeo enviado.");
  }

  async function enviarTeste() {
    if (!video || !telefoneValido(telefoneTeste)) return;
    setEnviandoTeste(true);
    const { error } = await supabase.functions.invoke("enviar-video-whatsapp", {
      body: { acao: "teste", video_path: video.caminho, texto, telefone: telefoneTeste },
    });
    setEnviandoTeste(false);
    qc.invalidateQueries({ queryKey: ["videos-whatsapp", "historico"] });
    if (error) toast.error(await descreverErroDaFunction(error));
    else toast.success("Teste enviado. Confira no WhatsApp.");
  }

  async function enviarATodos() {
    if (!video) return;
    setConfirmar(false);
    setEnviando(true);
    const { data, error } = await supabase.functions.invoke("enviar-video-whatsapp", {
      body: {
        acao: "enviar",
        titulo: titulo.trim() || video.nome,
        video_path: video.caminho,
        texto,
        owner_ids: [...selecionados],
      },
    });
    setEnviando(false);
    qc.invalidateQueries({ queryKey: ["videos-whatsapp", "historico"] });
    if (error) {
      toast.error(await descreverErroDaFunction(error));
      return;
    }
    const r = data as { enviados: number; falhas: number; sem_telefone: number; id: string };
    if (r.falhas) toast.warning(`${r.enviados} enviados, ${r.falhas} falharam. Veja o histórico.`);
    else toast.success(`${r.enviados} enviados.`);
    setAberto(r.id);
    limpar();
  }

  return (
    <PaginaInterna
      largura="larga"
      cabecalho={
        <CabecalhoPagina
          titulo="Vídeos por WhatsApp"
          subtitulo="Vídeo institucional para os proprietários, pelo WhatsApp oficial da RIOS"
          icone={<Film />}
          voltarPara="/painel"
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {/* 1. Vídeo */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">1. Vídeo</CardTitle>
              <p className="text-sm text-muted-foreground">MP4 de até 16 MB (limite da Meta).</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {videos.isLoading ? (
                <SectionSkeleton rows={2} showHeader={false} />
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {(videos.data ?? []).map((v) => {
                    const grande = v.tamanho > LIMITE_VIDEO_BYTES;
                    const ativo = video?.caminho === v.caminho;
                    return (
                      <button
                        key={v.caminho}
                        type="button"
                        onClick={() => setVideo(v)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                          ativo ? "border-primary bg-primary/5" : "hover:bg-muted/50",
                        )}
                      >
                        <Video className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{v.nome}</span>
                          <span className={cn("text-xs", grande ? "text-destructive" : "text-muted-foreground")}>
                            {formatarTamanho(v.tamanho)}
                            {grande && " · grande demais"}
                          </span>
                        </span>
                        {ativo && <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
              <input
                ref={entradaArquivo}
                type="file"
                accept="video/mp4"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void subirVideo(f);
                  e.target.value = "";
                }}
              />
              <Button variant="outline" size="sm" disabled={subindo} onClick={() => entradaArquivo.current?.click()}>
                {subindo ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                Enviar outro vídeo
              </Button>
              {videoGrandeDemais && (
                <p className="text-sm text-destructive">
                  Este vídeo passa de 16 MB. Comprima antes de enviar ou escolha outro.
                </p>
              )}
            </CardContent>
          </Card>

          {/* 2. Mensagem */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">2. Mensagem</CardTitle>
              <p className="text-sm text-muted-foreground">
                Vai entre o "Olá, nome!" e a despedida do modelo. As quebras de linha viram espaço.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="titulo-envio">Nome do envio (só para o histórico)</Label>
                <Input
                  id="titulo-envio"
                  value={titulo}
                  maxLength={120}
                  placeholder="Ex.: Vídeo do portal, dezembro"
                  onChange={(e) => setTitulo(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="texto-envio">Texto</Label>
                <Textarea
                  id="texto-envio"
                  rows={4}
                  value={texto}
                  maxLength={LIMITE_TEXTO}
                  placeholder="Ex.: Gravamos um vídeo curto mostrando tudo o que você acompanha pelo portal."
                  onChange={(e) => setTexto(e.target.value)}
                />
                <p className="text-right text-xs text-muted-foreground">
                  {texto.length}/{LIMITE_TEXTO}
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-2 rounded-lg border border-dashed p-3">
                <div className="min-w-[180px] flex-1 space-y-1.5">
                  <Label htmlFor="telefone-teste">Mandar um teste para</Label>
                  <Input
                    id="telefone-teste"
                    inputMode="tel"
                    placeholder="DDD + número"
                    value={telefoneTeste}
                    onChange={(e) => setTelefoneTeste(e.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  disabled={!prontoParaEnviar || !telefoneValido(telefoneTeste) || enviandoTeste}
                  onClick={enviarTeste}
                >
                  {enviandoTeste && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Enviar teste
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Prévia */}
        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Como chega</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl bg-muted p-3">
              <div className="overflow-hidden rounded-lg bg-card shadow-sm">
                {video && !videoGrandeDemais ? (
                  <video
                    key={video.caminho}
                    src={urlPublicaVideo(video.caminho)}
                    className="aspect-video w-full bg-foreground/90 object-contain"
                    controls
                    preload="metadata"
                  />
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center bg-muted-foreground/10 text-sm text-muted-foreground">
                    Escolha o vídeo
                  </div>
                )}
                <p className="whitespace-pre-line p-3 text-sm">{corpoDaMensagem(nomeExemplo, texto)}</p>
                <p className="px-3 pb-3 text-xs text-muted-foreground">{MODELO_RODAPE}</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              O nome muda para cada proprietário. Mensagem de marketing: a Meta cobra por envio e pode deixar de entregar a
              quem recebeu muito marketing.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 3. Proprietários */}
      <Card className="mt-4">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">3. Proprietários</CardTitle>
              <p className="text-sm text-muted-foreground">
                {comTelefone.length} de {donos.data?.length ?? 0} com telefone. Nada sai sem você confirmar.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={marcarTodos}>
                Marcar todos com telefone
              </Button>
              <Button variant="ghost" size="sm" onClick={limpar} disabled={!selecionados.size}>
                Limpar
              </Button>
            </div>
          </div>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Buscar por nome ou imóvel"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              aria-label="Buscar proprietário"
            />
          </div>
        </CardHeader>
        <CardContent>
          {donos.isLoading ? (
            <SectionSkeleton rows={4} showHeader={false} />
          ) : filtrados.length === 0 ? (
            <EmptyState ilustracao="busca" title="Ninguém encontrado" description="Tente outro nome ou imóvel." />
          ) : (
            <div className="grid max-h-[420px] gap-1 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
              {filtrados.map((d) => {
                const tem = telefoneValido(d.phone);
                return (
                  <label
                    key={d.id}
                    className={cn(
                      "flex items-start gap-3 rounded-lg p-2",
                      tem ? "cursor-pointer hover:bg-muted/50" : "opacity-60",
                    )}
                  >
                    <Checkbox
                      className="mt-0.5"
                      checked={selecionados.has(d.id)}
                      disabled={!tem}
                      onCheckedChange={() => alternar(d.id)}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{d.name ?? "Sem nome"}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {tem ? d.imoveis.join(", ") || "Sem imóvel" : "Sem telefone cadastrado"}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3 shadow-md">
        <p className="text-sm">
          <strong>{selecionados.size}</strong> proprietário{selecionados.size === 1 ? "" : "s"} marcado
          {selecionados.size === 1 ? "" : "s"}
          {!video && " · escolha o vídeo"}
          {video && !texto.trim() && " · escreva o texto"}
        </p>
        <Button disabled={!prontoParaEnviar || !selecionados.size || enviando} onClick={() => setConfirmar(true)}>
          {enviando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
          {enviando ? "Enviando… pode levar um minuto" : `Enviar para ${selecionados.size}`}
        </Button>
      </div>

      {/* Histórico */}
      <Card className="mt-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Envios feitos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {historico.isLoading ? (
            <SectionSkeleton rows={2} showHeader={false} />
          ) : !historico.data?.length ? (
            <EmptyState icon={<Send />} title="Nenhum envio ainda" description="O primeiro aparece aqui." />
          ) : (
            historico.data.map((h) => {
              const contar = (s: StatusEnvio) => h.whatsapp_videos_envios.filter((e) => e.status === s).length;
              const expandido = aberto === h.id;
              return (
                <div key={h.id} className="rounded-lg border">
                  <button
                    type="button"
                    className="flex w-full flex-wrap items-center gap-2 p-3 text-left"
                    onClick={() => setAberto(expandido ? null : h.id)}
                    aria-expanded={expandido}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {h.titulo}
                        {h.teste && <span className="ml-2 text-xs text-muted-foreground">(teste)</span>}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(h.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                        {h.criado_por_nome && ` · ${h.criado_por_nome}`}
                      </span>
                    </span>
                    {(["enviado", "falhou", "sem_telefone", "pendente"] as StatusEnvio[]).map((s) =>
                      contar(s) ? (
                        <Etiqueta key={s} tom={STATUS_ENVIO[s].tom} ponto>
                          {contar(s)} {STATUS_ENVIO[s].rotulo.toLowerCase()}
                        </Etiqueta>
                      ) : null,
                    )}
                    <ChevronDown
                      className={cn("h-4 w-4 text-muted-foreground transition-transform", expandido && "rotate-180")}
                    />
                  </button>
                  {expandido && (
                    <div className="space-y-1 border-t p-3">
                      <p className="mb-2 text-xs text-muted-foreground">{h.texto}</p>
                      {h.whatsapp_videos_envios.map((e) => (
                        <div key={e.id} className="flex flex-wrap items-center gap-2 text-sm">
                          <Etiqueta tom={STATUS_ENVIO[e.status].tom}>{STATUS_ENVIO[e.status].rotulo}</Etiqueta>
                          <span>{e.nome ?? e.telefone ?? "—"}</span>
                          {e.erro && <span className="text-xs text-destructive">{e.erro}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <AlertDialog open={confirmar} onOpenChange={setConfirmar}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Enviar o vídeo para {selecionados.size} proprietários?</AlertDialogTitle>
            <AlertDialogDescription>
              Cada um recebe "{video?.nome}" no WhatsApp, com o texto que está na prévia. Depois de enviado, não dá para
              apagar a mensagem.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction onClick={enviarATodos}>Enviar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PaginaInterna>
  );
}
