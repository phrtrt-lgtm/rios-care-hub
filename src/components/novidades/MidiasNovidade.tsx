import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { duracaoCurta, imagemDaMidia, miniaturaDaMidia, proporcaoDaMidia, urlDaMidia, type MidiaNovidade } from "@/lib/novidades";
import { PlayerVideo } from "./PlayerVideo";

/**
 * As fotos e os vídeos de uma novidade.
 *
 * - Uma mídia só: ocupa a largura do cartão, inteira (nunca cortada). Foto ou
 *   vídeo em pé ficam centralizados, com o próprio quadro desfocado nos lados.
 * - Duas a quatro: mosaico. Cinco ou mais: mosaico de cinco com "+N".
 * - Tocar numa foto (ou num vídeo do mosaico) abre a tela cheia, que passa de
 *   uma mídia para a outra com o dedo, as setas ou o teclado.
 *
 * Sobreposições em preto e branco de propósito: ficam sobre a foto, não sobre o tema.
 */

interface Props {
  midias: MidiaNovidade[];
  titulo: string;
  className?: string;
}

const limitar = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

/** Moldura de uma mídia sozinha: no celular acompanha a mídia; em tela larga, a mídia em pé ganha uma moldura deitada. */
function moldura(m: MidiaNovidade): CSSProperties {
  const r = proporcaoDaMidia(m);
  return {
    "--pm": String(limitar(r, 0.72, 2.2)),
    "--pd": String(r < 1.15 ? 1.5 : limitar(r, 1.3, 2.2)),
  } as CSSProperties;
}

function Selo({ midia, grande }: { midia: MidiaNovidade; grande?: boolean }) {
  if (midia.tipo !== "video") return null;
  return (
    <>
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-white/25 transition-transform group-hover/tile:scale-105 motion-reduce:transition-none",
            grande ? "h-14 w-14" : "h-10 w-10",
          )}
        >
          <Play className={cn("ml-0.5", grande ? "h-6 w-6" : "h-4 w-4")} aria-hidden="true" />
        </span>
      </span>
      {midia.duracao ? (
        <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/65 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white">
          {duracaoCurta(midia.duracao)}
        </span>
      ) : null}
    </>
  );
}

function Azulejo({
  midia,
  indice,
  total,
  resto,
  onAbrir,
  className,
}: {
  midia: MidiaNovidade;
  indice: number;
  total: number;
  /** Quantas ficaram de fora do mosaico (mostrado no último azulejo) */
  resto?: number;
  onAbrir: (i: number) => void;
  className?: string;
}) {
  const rotulo = `${midia.tipo === "video" ? "Vídeo" : "Foto"} ${indice + 1} de ${total}${midia.legenda ? `: ${midia.legenda}` : ""}`;
  return (
    <button
      type="button"
      onClick={() => onAbrir(indice)}
      aria-label={`Abrir ${rotulo}`}
      className={cn(
        "group/tile relative block h-full w-full overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        className,
      )}
    >
      <img
        src={miniaturaDaMidia(midia) ?? undefined}
        alt={midia.legenda ?? ""}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/tile:scale-[1.04] motion-reduce:transition-none"
      />
      <Selo midia={midia} grande={total <= 2} />
      {resto ? (
        <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-2xl font-semibold text-white">+{resto}</span>
      ) : null}
    </button>
  );
}

export function MidiasNovidade({ midias, titulo, className }: Props) {
  const [aberta, setAberta] = useState<number | null>(null);
  if (midias.length === 0) return null;

  const total = midias.length;
  const visor = aberta != null && <VisualizadorMidia midias={midias} titulo={titulo} inicial={aberta} onFechar={() => setAberta(null)} />;

  if (total === 1) {
    const m = midias[0];
    const imagem = imagemDaMidia(m);
    return (
      <figure className={className}>
        <div style={moldura(m)} className="relative isolate aspect-[var(--pm)] w-full overflow-hidden bg-muted sm:aspect-[var(--pd)]">
          {m.tipo === "video" ? (
            <PlayerVideo src={urlDaMidia(m.caminho) ?? ""} poster={imagem} titulo={m.legenda || titulo} duracao={m.duracao} />
          ) : (
            <button
              type="button"
              onClick={() => setAberta(0)}
              aria-label={`Ampliar a foto${m.legenda ? `: ${m.legenda}` : ""}`}
              className="group/tile absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <img src={miniaturaDaMidia(m) ?? undefined} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-70 blur-2xl" />
              <img
                src={imagem ?? undefined}
                alt={m.legenda ?? ""}
                loading="lazy"
                decoding="async"
                width={m.largura}
                height={m.altura}
                className="h-full w-full object-contain transition-transform duration-500 group-hover/tile:scale-[1.015] motion-reduce:transition-none"
              />
            </button>
          )}
        </div>
        {m.legenda && <figcaption className="px-4 pt-2 text-xs text-muted-foreground sm:px-5">{m.legenda}</figcaption>}
        {visor}
      </figure>
    );
  }

  const mostradas = midias.slice(0, 5);
  const resto = total - mostradas.length;
  const azulejo = (i: number, classe?: string) => (
    <Azulejo
      key={mostradas[i].id}
      midia={mostradas[i]}
      indice={i}
      total={total}
      resto={i === mostradas.length - 1 && resto > 0 ? resto : undefined}
      onAbrir={setAberta}
      className={classe}
    />
  );

  return (
    <div className={className}>
      {mostradas.length === 2 && <div className="grid aspect-[2/1] grid-cols-2 gap-0.5">{[0, 1].map((i) => azulejo(i))}</div>}
      {mostradas.length === 3 && (
        <div className="grid aspect-[3/2] grid-cols-3 grid-rows-2 gap-0.5">
          {azulejo(0, "col-span-2 row-span-2")}
          {azulejo(1)}
          {azulejo(2)}
        </div>
      )}
      {mostradas.length === 4 && <div className="grid aspect-[4/3] grid-cols-2 grid-rows-2 gap-0.5 sm:aspect-[3/2]">{[0, 1, 2, 3].map((i) => azulejo(i))}</div>}
      {mostradas.length === 5 && (
        <div className="grid aspect-[6/5] grid-cols-6 grid-rows-5 gap-0.5 sm:aspect-[3/2]">
          {azulejo(0, "col-span-3 row-span-3")}
          {azulejo(1, "col-span-3 row-span-3")}
          {azulejo(2, "col-span-2 row-span-2")}
          {azulejo(3, "col-span-2 row-span-2")}
          {azulejo(4, "col-span-2 row-span-2")}
        </div>
      )}
      {visor}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tela cheia                                                                  */
/* -------------------------------------------------------------------------- */

const BOTAO_VISOR =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-0";

export function VisualizadorMidia({
  midias,
  titulo,
  inicial,
  onFechar,
}: {
  midias: MidiaNovidade[];
  titulo: string;
  inicial: number;
  onFechar: () => void;
}) {
  const [indice, setIndice] = useState(inicial);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const total = midias.length;
  const atual = midias[Math.min(indice, total - 1)];

  const ir = useCallback((passo: number) => setIndice((i) => Math.min(total - 1, Math.max(0, i + passo))), [total]);

  useEffect(() => {
    trilho.current?.querySelector<HTMLElement>(`[data-indice="${indice}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [indice]);

  if (!atual) return null;

  return (
    <Dialog.Root open onOpenChange={(aberto) => !aberto && onFechar()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/95 data-[state=open]:animate-fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") ir(1);
            else if (e.key === "ArrowLeft") ir(-1);
          }}
          className="fixed inset-0 z-[81] flex flex-col outline-none"
        >
          <Dialog.Title className="sr-only">{titulo}</Dialog.Title>

          <div className="flex items-center justify-between gap-3 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium tabular-nums backdrop-blur">
              {indice + 1} de {total}
            </span>
            <Dialog.Close className={BOTAO_VISOR} aria-label="Fechar">
              <X className="h-5 w-5" aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-2 py-3 sm:px-16"
            onPointerDown={(e) => {
              const alvo = e.target as HTMLElement;
              toque.current = e.pointerType === "touch" && !alvo.closest("[role=slider],input,button") ? { x: e.clientX, y: e.clientY } : null;
            }}
            onPointerUp={(e) => {
              const inicio = toque.current;
              toque.current = null;
              if (!inicio) return;
              const dx = e.clientX - inicio.x;
              if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(e.clientY - inicio.y) * 1.4) ir(dx < 0 ? 1 : -1);
            }}
          >
            {atual.tipo === "video" ? (
              <div className="h-full w-full overflow-hidden rounded-xl">
                <PlayerVideo
                  key={atual.id}
                  src={urlDaMidia(atual.caminho) ?? ""}
                  poster={imagemDaMidia(atual)}
                  titulo={atual.legenda || titulo}
                  duracao={atual.duracao}
                  autoPlay
                  imersivo
                />
              </div>
            ) : (
              <img
                key={atual.id}
                src={imagemDaMidia(atual) ?? undefined}
                alt={atual.legenda ?? titulo}
                className="max-h-full max-w-full select-none rounded-lg object-contain motion-safe:animate-fade-in"
                draggable={false}
              />
            )}

            {total > 1 && (
              <>
                <button type="button" onClick={() => ir(-1)} disabled={indice === 0} aria-label="Anterior" className={cn(BOTAO_VISOR, "absolute left-3 top-1/2 hidden -translate-y-1/2 sm:flex")}>
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => ir(1)} disabled={indice === total - 1} aria-label="Próxima" className={cn(BOTAO_VISOR, "absolute right-3 top-1/2 hidden -translate-y-1/2 sm:flex")}>
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <div className="px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
            {atual.legenda && <p className="mx-auto mb-2 max-w-2xl text-sm text-white/90">{atual.legenda}</p>}
            {total > 1 && (
              <div ref={trilho} className="mx-auto flex max-w-full justify-start gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden">
                {midias.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    data-indice={i}
                    onClick={() => setIndice(i)}
                    aria-label={`Ver ${m.tipo === "video" ? "vídeo" : "foto"} ${i + 1}`}
                    aria-current={i === indice}
                    className={cn(
                      "relative h-12 w-12 shrink-0 overflow-hidden rounded-md transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
                      i === indice ? "opacity-100 ring-2 ring-primary" : "opacity-50 hover:opacity-80",
                    )}
                  >
                    <img src={miniaturaDaMidia(m) ?? undefined} alt="" className="h-full w-full object-cover" loading="lazy" />
                    {m.tipo === "video" && <Play className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
