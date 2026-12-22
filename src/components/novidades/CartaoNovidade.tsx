import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Heart, MessageCircle, Pin } from "lucide-react";
import { cn } from "@/lib/utils";
import { Etiqueta } from "@/components/painel/Etiqueta";
import { TOM } from "@/components/painel/tons";
import { categoriaDe, miniaturaDaCapa, primeiroNomeDe, quandoFoi, type Novidade } from "@/lib/novidades";
import { MidiasNovidade } from "./MidiasNovidade";

/* -------------------------------------------------------------------------- */
/* Texto                                                                       */
/* -------------------------------------------------------------------------- */

/** `**negrito**` e endereços viram negrito e link; o resto é texto puro (nada de HTML). */
function emLinha(texto: string): ReactNode[] {
  return texto
    .split(/(\*\*[^*\n]+\*\*|https?:\/\/[^\s<]+)/g)
    .filter(Boolean)
    .map((parte, i) => {
      if (parte.length > 4 && parte.startsWith("**") && parte.endsWith("**")) {
        return (
          <strong key={i} className="font-semibold text-foreground">
            {parte.slice(2, -2)}
          </strong>
        );
      }
      if (/^https?:\/\//.test(parte)) {
        const endereco = parte.replace(/[.,;:!?)]+$/, "");
        return (
          <Fragment key={i}>
            <a href={endereco} target="_blank" rel="noopener noreferrer" className="break-words font-medium text-primary underline underline-offset-2 hover:no-underline">
              {endereco.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </a>
            {parte.slice(endereco.length)}
          </Fragment>
        );
      }
      return parte;
    });
}

/**
 * O texto da novidade. Linha em branco separa parágrafos; `- item` vira lista;
 * `## Subtítulo` vira subtítulo; `**assim**` vira negrito.
 */
export function CorpoNovidade({ texto, className }: { texto: string; className?: string }) {
  const blocos = texto
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  if (blocos.length === 0) return null;
  return (
    <div className={cn("space-y-3 text-[15px] leading-relaxed text-foreground/85", className)}>
      {blocos.map((bloco, i) => {
        const linhas = bloco.split("\n");
        if (linhas.every((l) => /^\s*[-•]\s+/.test(l))) {
          return (
            <ul key={i} className="list-disc space-y-1 pl-5 marker:text-primary">
              {linhas.map((l, j) => (
                <li key={j}>{emLinha(l.replace(/^\s*[-•]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        if (linhas.length === 1 && /^#{1,3}\s+/.test(bloco)) {
          return (
            <h3 key={i} className="pt-1 text-base font-semibold text-foreground">
              {bloco.replace(/^#{1,3}\s+/, "")}
            </h3>
          );
        }
        return (
          <p key={i}>
            {linhas.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {emLinha(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function TextoRecolhivel({ texto, aberto }: { texto: string; aberto: boolean }) {
  const caixa = useRef<HTMLDivElement>(null);
  const conteudo = useRef<HTMLDivElement>(null);
  const [inteiro, setInteiro] = useState(aberto);
  const [passa, setPassa] = useState(false);

  useLayoutEffect(() => {
    const el = caixa.current;
    const dentro = conteudo.current;
    if (!el || !dentro || inteiro) return;
    let vivo = true;
    const medir = () => {
      if (vivo) setPassa(dentro.offsetHeight > el.clientHeight + 12);
    };
    medir();
    // A fonte pode chegar depois da primeira medida e dar uma linha a mais ao texto.
    void document.fonts?.ready.then(medir);
    if (typeof ResizeObserver === "undefined") {
      return () => {
        vivo = false;
      };
    }
    // Observa o texto, não só a caixa: a caixa tem altura máxima e não muda
    // quando o texto cresce.
    const observador = new ResizeObserver(medir);
    observador.observe(dentro);
    observador.observe(el);
    return () => {
      vivo = false;
      observador.disconnect();
    };
  }, [texto, inteiro]);

  return (
    <div>
      <div ref={caixa} className={cn("relative overflow-hidden", !inteiro && "max-h-[9.75rem]")}>
        <div ref={conteudo}>
          <CorpoNovidade texto={texto} />
        </div>
        {!inteiro && passa && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-card to-transparent" aria-hidden="true" />}
      </div>
      {!inteiro && passa && (
        <button
          type="button"
          onClick={() => setInteiro(true)}
          className="mt-1.5 rounded text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Continuar lendo
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Curtir                                                                      */
/* -------------------------------------------------------------------------- */

export function BotaoCurtir({ curtiu, curtidas, onMudar }: { curtiu: boolean; curtidas: number; onMudar: (curtir: boolean) => void }) {
  const [pulso, setPulso] = useState(0);
  return (
    <button
      type="button"
      aria-pressed={curtiu}
      aria-label={curtiu ? "Tirar a curtida" : "Curtir"}
      onClick={() => {
        if (!curtiu) setPulso((p) => p + 1);
        onMudar(!curtiu);
      }}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        curtiu ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Heart key={pulso} className={cn("h-[18px] w-[18px]", curtiu && "fill-current", pulso > 0 && curtiu && "motion-safe:animate-pop-in")} aria-hidden="true" />
      <span className="tabular-nums">{curtidas > 0 ? curtidas : "Curtir"}</span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Cartão                                                                      */
/* -------------------------------------------------------------------------- */

interface Props {
  novidade: Novidade;
  /** Texto inteiro, sem "Continuar lendo" (página de leitura) */
  aberta?: boolean;
  /** Anel de destaque: a pessoa acabou de escolher esta no topo */
  destaque?: boolean;
  /** Título maior (a primeira do feed e a página de leitura) */
  grande?: boolean;
  /** Sem ele o cartão não mostra o botão de curtir (prévia da equipe) */
  onCurtir?: (curtir: boolean) => void;
  /** Ficou à vista por um instante: hora de marcar como lida */
  onVista?: () => void;
  /** Proprietário: conversar com a RIOS sobre esta novidade */
  onConversar?: () => void;
  className?: string;
}

export function CartaoNovidade({ novidade, aberta = false, destaque = false, grande = false, onCurtir, onVista, onConversar, className }: Props) {
  const raiz = useRef<HTMLElement>(null);
  const categoria = categoriaDe(novidade.categoria);
  const Icone = categoria.icone;
  const autor = primeiroNomeDe(novidade.autor_nome);

  // Lida = ficou pelo menos metade à vista por 1,2 s (ou um terço, se for mais alta que a tela).
  const aoVer = useRef(onVista);
  aoVer.current = onVista;
  useEffect(() => {
    const el = raiz.current;
    if (!el || novidade.lida || !aoVer.current || typeof IntersectionObserver === "undefined") return;
    let relogio: number | undefined;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        window.clearTimeout(relogio);
        if (entrada.isIntersecting) {
          relogio = window.setTimeout(() => {
            aoVer.current?.();
            observador.disconnect();
          }, 1200);
        }
      },
      { threshold: 0.35 },
    );
    observador.observe(el);
    return () => {
      window.clearTimeout(relogio);
      observador.disconnect();
    };
  }, [novidade.id, novidade.lida]);

  return (
    <article
      ref={raiz}
      id={`novidade-${novidade.id}`}
      className={cn(
        "scroll-mt-28 overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow duration-300",
        destaque ? "ring-2 ring-primary/60 shadow-lg" : "hover:shadow-md",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-4 pt-4 sm:px-5">
        <Etiqueta tom={categoria.tom} icone={<Icone />}>
          {categoria.rotulo}
        </Etiqueta>
        {novidade.fixada && (
          <Etiqueta tom="neutral" icone={<Pin />}>
            Fixada
          </Etiqueta>
        )}
        {!novidade.lida && (
          <Etiqueta tom="primary" solida>
            Nova
          </Etiqueta>
        )}
        <span className="ml-auto text-xs text-muted-foreground">
          {quandoFoi(novidade.publicada_em)}
          {autor ? ` · por ${autor}` : ""}
        </span>
      </header>

      <h2 className={cn("px-4 pt-2.5 font-semibold leading-tight tracking-tight text-foreground sm:px-5", grande ? "text-2xl sm:text-[1.75rem]" : "text-xl sm:text-2xl")}>
        {novidade.titulo}
      </h2>

      {novidade.midias.length > 0 && <MidiasNovidade midias={novidade.midias} titulo={novidade.titulo} className="mt-3.5" />}

      {novidade.corpo.trim() ? (
        <div className="px-4 pt-3.5 sm:px-5">
          <TextoRecolhivel key={novidade.id} texto={novidade.corpo} aberto={aberta} />
        </div>
      ) : novidade.resumo.trim() ? (
        <p className="px-4 pt-3.5 text-[15px] leading-relaxed text-foreground/85 sm:px-5">{novidade.resumo}</p>
      ) : null}

      {(onCurtir || onConversar) && (
        <footer className="mt-3 flex items-center gap-1 border-t px-2 py-1.5 sm:px-3">
          {onCurtir && <BotaoCurtir curtiu={novidade.curtiu} curtidas={novidade.curtidas} onMudar={onCurtir} />}
          {onConversar && (
            <button
              type="button"
              onClick={onConversar}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
              Falar com a RIOS
            </button>
          )}
        </footer>
      )}
      {!onCurtir && !onConversar && <div className="h-4" />}
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Linha compacta                                                              */
/* -------------------------------------------------------------------------- */

/** Uma novidade em uma linha: miniatura, categoria, título e data. */
export function LinhaNovidade({ novidade, onAbrir }: { novidade: Novidade; onAbrir: () => void }) {
  const categoria = categoriaDe(novidade.categoria);
  const Icone = categoria.icone;
  const capa = miniaturaDaCapa(novidade);
  return (
    <button
      type="button"
      onClick={onAbrir}
      className="group flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className={cn("relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg", TOM[categoria.tom].caixa)}>
        {capa ? <img src={capa} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Icone className="h-5 w-5" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-[11px] font-semibold uppercase tracking-wide", TOM[categoria.tom].texto)}>{categoria.rotulo}</span>
        <span className="line-clamp-2 text-sm font-medium leading-snug text-foreground group-hover:text-primary">{novidade.titulo}</span>
        <span className="block text-xs text-muted-foreground">{quandoFoi(novidade.publicada_em)}</span>
      </span>
      {!novidade.lida && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Nova" />}
    </button>
  );
}
