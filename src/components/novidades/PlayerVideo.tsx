import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { duracaoCurta } from "@/lib/novidades";

/**
 * Player de vídeo das novidades: toque para tocar e pausar, barra de
 * progresso, som e tela cheia. Sem os controles do navegador.
 *
 * - Um vídeo por vez: dar o play em um pausa o que estava tocando.
 * - Saiu da tela (rolou a página), pausa sozinho.
 * - O vídeo nunca é cortado: fica inteiro dentro da moldura, e o que sobra
 *   dos lados é o próprio quadro de capa desfocado.
 */

let tocandoAgora: HTMLVideoElement | null = null;

// No iPhone e no iPad o volume é do aparelho: `video.volume` não obedece.
const SEM_VOLUME =
  typeof navigator !== "undefined" &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

const BOTAO =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

interface Props {
  src: string;
  poster?: string | null;
  titulo: string;
  /** Duração conhecida (do envio), mostrada antes de o vídeo carregar */
  duracao?: number;
  autoPlay?: boolean;
  /** Dentro da tela cheia das novidades: sem o botão de tela cheia do navegador */
  imersivo?: boolean;
  className?: string;
}

export function PlayerVideo({ src, poster, titulo, duracao: duracaoConhecida, autoPlay, imersivo, className }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const caixaRef = useRef<HTMLDivElement>(null);
  const esconderRef = useRef<number>();
  const [tocando, setTocando] = useState(false);
  const [comecou, setComecou] = useState(false);
  const [esperando, setEsperando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [mudo, setMudo] = useState(false);
  const [volume, setVolume] = useState(1);
  const [tempo, setTempo] = useState(0);
  const [duracao, setDuracao] = useState(0);
  const [controles, setControles] = useState(true);
  const [cheio, setCheio] = useState(false);

  const mostrarControles = useCallback(() => {
    setControles(true);
    window.clearTimeout(esconderRef.current);
    esconderRef.current = window.setTimeout(() => setControles(false), 2600);
  }, []);
  useEffect(() => () => window.clearTimeout(esconderRef.current), []);

  const tocar = useCallback(async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      await v.play();
    } catch {
      /* sem gesto recente o navegador recusa: fica a capa com o botão */
    }
  }, []);

  const alternar = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void tocar();
    else v.pause();
    mostrarControles();
  }, [tocar, mostrarControles]);

  useEffect(() => {
    if (autoPlay) void tocar();
  }, [autoPlay, tocar]);

  // Rolou para fora da tela: pausa.
  useEffect(() => {
    const caixa = caixaRef.current;
    if (!caixa || typeof IntersectionObserver === "undefined") return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting && !document.fullscreenElement) videoRef.current?.pause();
      },
      { threshold: 0.2 },
    );
    observador.observe(caixa);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    const ler = () => setCheio(document.fullscreenElement === caixaRef.current);
    document.addEventListener("fullscreenchange", ler);
    return () => document.removeEventListener("fullscreenchange", ler);
  }, []);

  useEffect(
    () => () => {
      if (tocandoAgora === videoRef.current) tocandoAgora = null;
    },
    [],
  );

  const aoTeclar = (e: React.KeyboardEvent) => {
    const v = videoRef.current;
    if (!v || (e.target as HTMLElement).tagName === "INPUT") return;
    const k = e.key.toLowerCase();
    if (k === " " || k === "k") {
      e.preventDefault();
      alternar();
    } else if (k === "m") {
      v.muted = !v.muted;
    } else if (k === "arrowright") {
      e.stopPropagation();
      v.currentTime = Math.min(v.duration || 0, v.currentTime + 5);
    } else if (k === "arrowleft") {
      e.stopPropagation();
      v.currentTime = Math.max(0, v.currentTime - 5);
    }
  };

  const buscar = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v || !duracao) return;
    const r = e.currentTarget.getBoundingClientRect();
    v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * duracao;
    mostrarControles();
  };

  const alternarSom = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted && v.volume === 0) v.volume = 0.5;
    mostrarControles();
  };

  const mudarVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const x = Number(e.target.value);
    v.volume = x;
    v.muted = x === 0;
    mostrarControles();
  };

  const alternarTelaCheia = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const caixa = caixaRef.current;
    const v = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (caixa?.requestFullscreen) await caixa.requestFullscreen();
      else v?.webkitEnterFullscreen?.(); // iPhone: só o próprio vídeo entra em tela cheia
    } catch {
      /* navegador sem tela cheia: segue normal */
    }
  };

  const total = duracao || duracaoConhecida || 0;
  const progresso = duracao ? tempo / duracao : 0;
  const visiveis = controles || !tocando;
  const nivel = Math.round((mudo ? 0 : volume) * 100);
  const podeTelaCheia =
    !imersivo && typeof document !== "undefined" && (document.fullscreenEnabled || (SEM_VOLUME && "webkitEnterFullscreen" in HTMLVideoElement.prototype));

  return (
    <div
      ref={caixaRef}
      role="region"
      aria-label={`Vídeo: ${titulo}`}
      tabIndex={0}
      onKeyDown={aoTeclar}
      onPointerMove={mostrarControles}
      onClick={alternar}
      // sobreposições em preto e branco de propósito: ficam sobre o vídeo, não sobre o tema
      className={cn(
        "group/player relative isolate h-full w-full select-none overflow-hidden bg-black outline-none focus-visible:ring-2 focus-visible:ring-ring",
        visiveis ? "cursor-pointer" : "cursor-none",
        className,
      )}
    >
      {poster && (
        <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
      )}
      <video
        ref={videoRef}
        src={src}
        poster={poster ?? undefined}
        playsInline
        // com o quadro de capa não é preciso tocar no arquivo antes do play: um feed com vários vídeos não baixa nada
        preload={autoPlay ? "auto" : poster ? "none" : "metadata"}
        onPlay={(e) => {
          if (tocandoAgora && tocandoAgora !== e.currentTarget) tocandoAgora.pause();
          tocandoAgora = e.currentTarget;
          setTocando(true);
          setComecou(true);
          setFalhou(false);
          mostrarControles();
        }}
        onPause={() => setTocando(false)}
        onEnded={() => setTocando(false)}
        onWaiting={() => setEsperando(true)}
        onPlaying={() => setEsperando(false)}
        onCanPlay={() => setEsperando(false)}
        onError={() => {
          setFalhou(true);
          setEsperando(false);
        }}
        onTimeUpdate={(e) => setTempo(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuracao(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onVolumeChange={(e) => {
          setMudo(e.currentTarget.muted);
          setVolume(e.currentTarget.volume);
        }}
        className="h-full w-full object-contain"
      />

      {falhou ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 p-6 text-center text-sm text-white">
          Este vídeo não tocou neste aparelho. Tente de novo ou abra em outro navegador.
        </div>
      ) : (
        !tocando && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {/* o vídeo inteiro responde ao toque; o botão existe para o teclado e o leitor de tela */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                alternar();
              }}
              aria-label={comecou ? "Continuar o vídeo" : `Assistir: ${titulo}`}
              className="pointer-events-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl ring-4 ring-white/25 transition-transform focus-visible:outline-none focus-visible:ring-white group-hover/player:scale-105 motion-reduce:transition-none sm:h-[4.5rem] sm:w-[4.5rem]"
            >
              <Play className="ml-1 h-7 w-7" aria-hidden="true" />
            </button>
          </div>
        )
      )}

      {esperando && tocando && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-9 w-9 animate-spin text-white/90" aria-hidden="true" />
        </div>
      )}

      {!comecou && total > 0 && (
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/65 px-2 py-0.5 text-xs font-medium tabular-nums text-white">
          {duracaoCurta(total)}
        </span>
      )}

      {comecou && (
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent pb-1 pt-12 transition-opacity duration-300",
            visiveis ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <div className="flex items-center gap-1 px-2 text-white">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                alternar();
              }}
              aria-label={tocando ? "Pausar" : "Tocar"}
              className={BOTAO}
            >
              {tocando ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />}
            </button>
            <span className="text-xs tabular-nums text-white/90">
              {duracaoCurta(tempo) || "0:00"} <span className="text-white/55">/ {duracaoCurta(total) || "0:00"}</span>
            </span>
            <span className="flex-1" />
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={alternarSom} aria-label={mudo ? "Ligar o som" : "Sem som"} aria-pressed={mudo} className={BOTAO}>
                {mudo ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
              </button>
              {!SEM_VOLUME && (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={mudo ? 0 : volume}
                  onChange={mudarVolume}
                  aria-label="Volume"
                  className="hidden h-1 w-16 cursor-pointer appearance-none rounded-full sm:block [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                  style={{ background: `linear-gradient(to right, hsl(var(--primary)) ${nivel}%, rgb(255 255 255 / 0.3) ${nivel}%)` }}
                />
              )}
            </div>
            {podeTelaCheia && (
              <button type="button" onClick={alternarTelaCheia} aria-label={cheio ? "Sair da tela cheia" : "Tela cheia"} className={BOTAO}>
                {cheio ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
              </button>
            )}
          </div>
          <div
            role="slider"
            tabIndex={-1}
            aria-label="Posição no vídeo"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progresso * 100)}
            onClick={buscar}
            className="mx-3 cursor-pointer py-2"
          >
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/30">
              <div className="h-full rounded-full bg-primary" style={{ width: `${progresso * 100}%` }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
