import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, ChevronLeft, ChevronRight, ImagePlus, Loader2, Pin, Play, Send, Star, Trash2, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { TOM } from "@/components/painel/tons";
import { CartaoNovidade } from "@/components/novidades/CartaoNovidade";
import { CHAVES_NOVIDADES, salvarNovidade } from "@/hooks/useNovidades";
import {
  CATEGORIAS,
  ORDEM_CATEGORIAS,
  STATUS_NOVIDADE,
  duracaoCurta,
  miniaturaDaMidia,
  type CategoriaNovidade,
  type MidiaNovidade,
  type Novidade,
  type NovidadeDaEquipe,
} from "@/lib/novidades";
import { LIMITE_VIDEO_MB, MAX_MIDIAS, TIPOS_ACEITOS, VIDEO_PESADO_MB, apagarMidia, ehVideo, enviarMidia } from "@/lib/novidadesMidia";

/**
 * Editor de uma novidade: assunto, título, texto, fotos e vídeos, com a prévia
 * de como o proprietário vê. Salvar não avisa ninguém; quem avisa é o
 * "Publicar", que passa pelo diálogo de publicação.
 */

interface Props {
  /** `null` = publicação nova */
  original: NovidadeDaEquipe | null;
  onFechar: () => void;
  /** Salvou e quer publicar: quem chamou abre o diálogo de publicação */
  onPublicar: (id: string) => void;
}

interface Subindo {
  chave: string;
  tipo: "imagem" | "video";
  previa: string | null;
  fracao: number;
  erro: string | null;
}

const caminhoDeCapa = (m: MidiaNovidade) => (m.tipo === "video" ? (m.poster ?? null) : m.caminho);

function textoDoErro(e: unknown): string {
  const texto = e instanceof Error ? e.message : String(e ?? "");
  if (/row-level security|permission denied/i.test(texto)) return "Sua conta não pode publicar novidades.";
  if (/novidades_titulo|titulo/i.test(texto) && /check/i.test(texto)) return "O título precisa ter de 3 a 140 letras.";
  return texto || "Não deu para salvar. Tente de novo.";
}

export function EditorNovidade({ original, onFechar, onPublicar }: Props) {
  const { profile } = useAuth();
  const qc = useQueryClient();
  const [id] = useState(() => original?.id ?? crypto.randomUUID());
  const [existe, setExiste] = useState(!!original);
  const [categoria, setCategoria] = useState<CategoriaNovidade>(original?.categoria ?? "novidade");
  const [titulo, setTitulo] = useState(original?.titulo ?? "");
  const [corpo, setCorpo] = useState(original?.corpo ?? "");
  const [resumo, setResumo] = useState(original?.resumo ?? "");
  const [midias, setMidias] = useState<MidiaNovidade[]>(original?.midias ?? []);
  const [capa, setCapa] = useState<string | null>(original?.capa ?? null);
  const [fixada, setFixada] = useState(original?.fixada ?? false);
  const [subindo, setSubindo] = useState<Subindo[]>([]);
  const [arrastando, setArrastando] = useState(false);
  const [salvando, setSalvando] = useState<"rascunho" | "publicar" | null>(null);
  const [confirmarSaida, setConfirmarSaida] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);

  const status = original?.status ?? "rascunho";
  const publicada = status === "publicada";

  // A capa vale só enquanto a mídia dela está na publicação; sem escolha, é a primeira.
  const capaEfetiva = useMemo(() => {
    if (capa && midias.some((m) => caminhoDeCapa(m) === capa)) return capa;
    return midias[0] ? caminhoDeCapa(midias[0]) : null;
  }, [capa, midias]);

  const retrato = useMemo(
    () => JSON.stringify({ categoria, titulo: titulo.trim(), corpo: corpo.trim(), resumo: resumo.trim(), midias, capa: capaEfetiva, fixada }),
    [categoria, titulo, corpo, resumo, midias, capaEfetiva, fixada],
  );
  const [salvo, setSalvo] = useState(retrato);
  const mudou = retrato !== salvo;
  const enviandoArquivo = subindo.some((s) => !s.erro);

  /* ------------------------------ arquivos órfãos ------------------------------ */
  // Tudo o que passou por este editor e o que o banco conhece. Ao sair, o que
  // subiu e não foi salvo é apagado; ao salvar, o que foi tirado é apagado.
  const todas = useRef(new Map<string, MidiaNovidade>((original?.midias ?? []).map((m) => [m.id, m])));
  const noBanco = useRef(new Set((original?.midias ?? []).map((m) => m.id)));
  const vivo = useRef(true);
  useEffect(() => {
    vivo.current = true;
    const mapa = todas.current;
    const gravadas = noBanco;
    return () => {
      vivo.current = false;
      for (const [mid, m] of mapa) if (!gravadas.current.has(mid)) void apagarMidia(m);
    };
  }, []);

  useEffect(() => {
    if (!mudou && !enviandoArquivo) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [mudou, enviandoArquivo]);

  /* ---------------------------------- envio ---------------------------------- */
  const adicionar = useCallback(
    async (lista: File[]) => {
      const arquivos = lista.filter((a) => a.type.startsWith("image/") || ehVideo(a));
      if (arquivos.length < lista.length) toast.error("Só fotos e vídeos entram na publicação.");
      const vagas = MAX_MIDIAS - midias.length - subindo.filter((s) => !s.erro).length;
      if (arquivos.length > vagas) toast.error(`Cada publicação leva até ${MAX_MIDIAS} fotos e vídeos.`);
      const aceitos = arquivos.slice(0, Math.max(0, vagas));
      if (aceitos.length === 0) return;

      const fila = aceitos.map((arquivo, i) => ({
        arquivo,
        item: {
          chave: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}`,
          tipo: ehVideo(arquivo) ? ("video" as const) : ("imagem" as const),
          previa: ehVideo(arquivo) ? null : URL.createObjectURL(arquivo),
          fracao: 0,
          erro: null,
        },
      }));
      setSubindo((a) => [...a, ...fila.map((f) => f.item)]);

      // um por vez: vídeo grande e várias fotos juntos travam o envio em rede fraca
      for (const { arquivo, item } of fila) {
        const megas = arquivo.size / 1024 / 1024;
        if (item.tipo === "video" && megas > VIDEO_PESADO_MB && megas <= LIMITE_VIDEO_MB) {
          toast.warning(`O vídeo tem ${megas.toFixed(0)} MB e pode demorar a abrir no celular. Se puder, exporte em 720p.`);
        }
        try {
          const midia = await enviarMidia(id, arquivo, (fracao) => {
            if (vivo.current) setSubindo((a) => a.map((s) => (s.chave === item.chave ? { ...s, fracao } : s)));
          });
          if (!vivo.current) {
            void apagarMidia(midia); // a pessoa saiu do editor no meio do envio
            continue;
          }
          todas.current.set(midia.id, midia);
          setMidias((a) => [...a, midia]);
          setSubindo((a) => a.filter((s) => s.chave !== item.chave));
        } catch (e) {
          const erro = e instanceof Error ? e.message : "Não deu para enviar este arquivo.";
          if (vivo.current) setSubindo((a) => a.map((s) => (s.chave === item.chave ? { ...s, erro } : s)));
        } finally {
          if (item.previa) URL.revokeObjectURL(item.previa);
        }
      }
    },
    [id, midias.length, subindo],
  );

  const mover = (indice: number, passo: number) =>
    setMidias((a) => {
      const destino = indice + passo;
      if (destino < 0 || destino >= a.length) return a;
      const copia = [...a];
      [copia[indice], copia[destino]] = [copia[destino], copia[indice]];
      return copia;
    });

  const tirar = (m: MidiaNovidade) => {
    setMidias((a) => a.filter((x) => x.id !== m.id));
    if (capa && caminhoDeCapa(m) === capa) setCapa(null);
  };

  const legendar = (mid: string, legenda: string) =>
    setMidias((a) => a.map((m) => (m.id === mid ? { ...m, legenda: legenda.slice(0, 160) || undefined } : m)));

  /* ---------------------------------- salvar --------------------------------- */
  const salvar = async (modo: "rascunho" | "publicar"): Promise<boolean> => {
    if (titulo.trim().length < 3) {
      toast.error("Dê um título à novidade.");
      return false;
    }
    if (!corpo.trim() && !resumo.trim() && midias.length === 0) {
      toast.error("Escreva o texto ou inclua uma foto ou um vídeo.");
      return false;
    }
    if (enviandoArquivo) {
      toast.error("Espere o envio dos arquivos terminar.");
      return false;
    }
    setSalvando(modo);
    try {
      if (mudou || !existe) {
        await salvarNovidade({ id, titulo, resumo, corpo, categoria, midias, capa: capaEfetiva, fixada }, !existe);
        setExiste(true);
        setSalvo(retrato);
        const atuais = new Set(midias.map((m) => m.id));
        for (const [mid, m] of todas.current) {
          if (atuais.has(mid)) continue;
          void apagarMidia(m);
          todas.current.delete(mid);
        }
        noBanco.current = atuais;
        await qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.painel });
        void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.feed });
      }
      return true;
    } catch (e) {
      toast.error(textoDoErro(e));
      return false;
    } finally {
      setSalvando(null);
    }
  };

  const salvarRascunho = async () => {
    if (await salvar("rascunho")) toast.success(publicada ? "Alterações salvas. Ninguém é avisado de novo." : "Rascunho salvo");
  };

  const irPublicar = async () => {
    if (await salvar("publicar")) onPublicar(id);
  };

  const tentarSair = () => (mudou || enviandoArquivo ? setConfirmarSaida(true) : onFechar());

  /* ---------------------------------- prévia --------------------------------- */
  const previa: Novidade = {
    id,
    titulo: titulo.trim() || "Título da novidade",
    resumo,
    corpo,
    categoria,
    midias,
    capa: capaEfetiva,
    fixada,
    publicada_em: original?.publicada_em ?? new Date().toISOString(),
    autor_nome: original?.autor_nome ?? profile?.name ?? null,
    lida: true,
    curtiu: false,
    curtidas: 0,
  };

  const cheio = midias.length + subindo.filter((s) => !s.erro).length >= MAX_MIDIAS;

  return (
    <div className="min-h-screen bg-background">
      <header className="safe-area-top sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Button variant="ghost" size="icon" onClick={tentarSair} aria-label="Voltar" className="-ml-2 h-9 w-9 shrink-0 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-semibold leading-tight tracking-tight md:text-base">{original ? "Editar publicação" : "Nova publicação"}</h1>
              <p className="truncate text-xs text-muted-foreground">
                {publicada ? "Publicada: o que você salvar aparece na hora, sem novo aviso" : `${STATUS_NOVIDADE[status].rotulo}${mudou ? " · alterações por salvar" : ""}`}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button variant={publicada ? "default" : "outline"} size="sm" onClick={salvarRascunho} disabled={!!salvando || (!mudou && existe)}>
              {salvando === "rascunho" && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              {publicada ? "Salvar" : "Salvar rascunho"}
            </Button>
            {status === "rascunho" && (
              <Button size="sm" onClick={irPublicar} disabled={!!salvando}>
                {salvando === "publicar" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />}
                Publicar
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl items-start gap-6 px-4 py-4 pb-24 md:py-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="min-w-0 space-y-4">
          {/* Assunto */}
          <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
            <h2 className="text-sm font-semibold text-foreground">Assunto</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {ORDEM_CATEGORIAS.map((c) => {
                const Icone = CATEGORIAS[c].icone;
                const ativa = categoria === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={ativa}
                    onClick={() => setCategoria(c)}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      ativa ? cn(TOM[CATEGORIAS[c].tom].caixa, TOM[CATEGORIAS[c].tom].borda) : "border-border/70 text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icone className="h-4 w-4" aria-hidden="true" />
                    {CATEGORIAS[c].rotulo}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Texto */}
          <section className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
            <div className="space-y-1.5">
              <Label htmlFor="novidade-titulo">Título</Label>
              <Input
                id="novidade-titulo"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value.slice(0, 140))}
                placeholder="Ex.: O resumo de novembro já está no portal"
                className="h-11 text-base font-medium"
                autoFocus={!original}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="novidade-corpo">Texto</Label>
              <Textarea
                id="novidade-corpo"
                value={corpo}
                onChange={(e) => setCorpo(e.target.value.slice(0, 20000))}
                placeholder="Conte a novidade. Uma linha em branco separa os parágrafos."
                className="min-h-[14rem] text-[15px] leading-relaxed"
              />
              <p className="text-xs text-muted-foreground">
                Linha em branco separa parágrafos · <code>**negrito**</code> · <code>- item de lista</code> · <code>## subtítulo</code> · endereços viram link.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <Label htmlFor="novidade-resumo">Chamada do aviso (opcional)</Label>
                <span className="text-xs tabular-nums text-muted-foreground">{resumo.length}/320</span>
              </div>
              <Textarea
                id="novidade-resumo"
                value={resumo}
                onChange={(e) => setResumo(e.target.value.slice(0, 320))}
                placeholder="A frase que vai no e-mail e no WhatsApp. Em branco, usamos o começo do texto."
                className="min-h-[4.5rem]"
              />
            </div>
          </section>

          {/* Fotos e vídeos */}
          <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">Fotos e vídeos</h2>
              <span className="text-xs tabular-nums text-muted-foreground">
                {midias.length} de {MAX_MIDIAS}
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!cheio) setArrastando(true);
              }}
              onDragLeave={() => setArrastando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastando(false);
                void adicionar([...e.dataTransfer.files]);
              }}
              className={cn(
                "mt-3 flex flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
                arrastando ? "border-primary bg-primary/5" : "border-border",
              )}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden="true">
                <ImagePlus className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium text-foreground">Arraste fotos e vídeos para cá</p>
              <Button type="button" variant="outline" size="sm" onClick={() => entrada.current?.click()} disabled={cheio}>
                Escolher arquivos
              </Button>
              <p className="max-w-md text-xs text-muted-foreground">
                Foto em JPG ou PNG. Vídeo em MP4 de até {LIMITE_VIDEO_MB} MB (em pé ou deitado: os dois encaixam). A primeira é a capa, que vai no e-mail.
              </p>
              <input
                ref={entrada}
                type="file"
                multiple
                accept={TIPOS_ACEITOS}
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  void adicionar([...(e.target.files ?? [])]);
                  e.target.value = "";
                }}
              />
            </div>

            {(midias.length > 0 || subindo.length > 0) && (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {midias.map((m, i) => {
                  const ehCapa = caminhoDeCapa(m) === capaEfetiva;
                  return (
                    <li key={m.id} className="min-w-0">
                      <div className="group relative aspect-square overflow-hidden rounded-xl bg-muted">
                        <img src={miniaturaDaMidia(m) ?? undefined} alt="" className="h-full w-full object-cover" loading="lazy" />
                        {m.tipo === "video" && (
                          <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-1.5 py-0.5 text-[11px] font-medium text-white">
                            <Play className="h-3 w-3" aria-hidden="true" />
                            {duracaoCurta(m.duracao) || "Vídeo"}
                          </span>
                        )}
                        {ehCapa && (
                          <span className="pointer-events-none absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                            Capa
                          </span>
                        )}
                        {/* sobre a foto: preto e branco de propósito */}
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/75 to-transparent p-1.5 pt-6">
                          <span className="flex">
                            <BotaoDaFoto rotulo="Mover para antes" onClick={() => mover(i, -1)} desligado={i === 0}>
                              <ChevronLeft className="h-4 w-4" />
                            </BotaoDaFoto>
                            <BotaoDaFoto rotulo="Mover para depois" onClick={() => mover(i, 1)} desligado={i === midias.length - 1}>
                              <ChevronRight className="h-4 w-4" />
                            </BotaoDaFoto>
                          </span>
                          <span className="flex">
                            {!ehCapa && caminhoDeCapa(m) && (
                              <BotaoDaFoto rotulo="Usar como capa" onClick={() => setCapa(caminhoDeCapa(m))}>
                                <Star className="h-4 w-4" />
                              </BotaoDaFoto>
                            )}
                            <BotaoDaFoto rotulo="Tirar da publicação" onClick={() => tirar(m)}>
                              <Trash2 className="h-4 w-4" />
                            </BotaoDaFoto>
                          </span>
                        </div>
                      </div>
                      <Input
                        value={m.legenda ?? ""}
                        onChange={(e) => legendar(m.id, e.target.value)}
                        placeholder="Legenda (opcional)"
                        aria-label={`Legenda ${m.tipo === "video" ? "do vídeo" : "da foto"} ${i + 1}`}
                        className="mt-1.5 h-8 text-xs"
                      />
                    </li>
                  );
                })}

                {subindo.map((s) => (
                  <li key={s.chave} className="min-w-0">
                    <div className="relative flex aspect-square flex-col items-center justify-center gap-2 overflow-hidden rounded-xl bg-muted p-3 text-center">
                      {s.previa && !s.erro && <img src={s.previa} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />}
                      {s.erro ? (
                        <>
                          <p className="relative text-xs font-medium text-destructive">{s.erro}</p>
                          <Button type="button" variant="outline" size="sm" className="relative h-7 text-xs" onClick={() => setSubindo((a) => a.filter((x) => x.chave !== s.chave))}>
                            Tirar
                          </Button>
                        </>
                      ) : (
                        <>
                          {s.tipo === "video" ? <Video className="relative h-6 w-6 text-muted-foreground" aria-hidden="true" /> : <Loader2 className="relative h-6 w-6 animate-spin text-muted-foreground" aria-hidden="true" />}
                          <p className="relative text-xs font-medium text-foreground">
                            {s.fracao > 0 ? `Enviando ${s.tipo === "video" ? "o vídeo" : "a foto"}… ${Math.round(s.fracao * 100)}%` : "Preparando…"}
                          </p>
                          <div className="relative h-1.5 w-4/5 overflow-hidden rounded-full bg-background/70">
                            <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${Math.round(s.fracao * 100)}%` }} />
                          </div>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Opções */}
          <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
            <label htmlFor="novidade-fixada" className="flex cursor-pointer items-center gap-3">
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", fixada ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")} aria-hidden="true">
                <Pin className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">Fixar no topo do feed</span>
                <span className="block text-xs text-muted-foreground">Fica acima das outras até você desafixar.</span>
              </span>
              <Switch id="novidade-fixada" checked={fixada} onCheckedChange={setFixada} />
            </label>
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-20">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Como o proprietário vê</p>
          <CartaoNovidade novidade={previa} />
        </aside>
      </main>

      <ConfirmationDialog
        open={confirmarSaida}
        onOpenChange={setConfirmarSaida}
        title="Sair sem salvar?"
        description={enviandoArquivo ? "Ainda há arquivo sendo enviado. Saindo agora, ele é descartado junto com o que não foi salvo." : "O que você mudou desde a última vez que salvou será perdido."}
        confirmLabel="Sair sem salvar"
        cancelLabel="Continuar editando"
        variant="destructive"
        onConfirm={() => {
          setConfirmarSaida(false);
          onFechar();
        }}
      />
    </div>
  );
}

function BotaoDaFoto({ rotulo, onClick, desligado, children }: { rotulo: string; onClick: () => void; desligado?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desligado}
      aria-label={rotulo}
      title={rotulo}
      className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-30"
    >
      {children}
    </button>
  );
}
