import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { categoriaDe, miniaturaDaCapa, type Novidade } from "@/lib/novidades";
import type { GestoMaestro } from "./PauloMaestro";

/**
 * Onde fica cada cartão, em porcentagem do topo: `x` e `y` são o canto de cima à esquerda e `l` a largura
 * (a altura sai da proporção 4:3). `giro` deita o cartão, `ry` e `rx` viram no espaço, `fundo` é quanto ele
 * anda com o mouse (os da frente andam mais) e `atras` põe o cartão atrás do Paulo.
 */
interface Vaga {
  x: number;
  y: number;
  l: number;
  giro: number;
  ry: number;
  rx: number;
  fundo: number;
  atras?: boolean;
  /** de onde ele sai na entrada, em porcentagem do próprio tamanho: do lado do Paulo */
  de: [number, number];
}

// A primeira vaga é a da publicação mais nova: a maior, com o brilho quente.
const VAGAS_LARGAS: Vaga[] = [
  { x: 33.5, y: 8, l: 23, giro: -5, ry: 7, rx: 2, fundo: 14, de: [130, 90] },
  { x: 61.5, y: 7, l: 13, giro: 4, ry: -5, rx: 3, fundo: 6, atras: true, de: [60, 260] },
  { x: 82, y: 5, l: 15, giro: 7, ry: -9, rx: 2, fundo: 11, de: [-110, 180] },
  { x: 84, y: 38.5, l: 13.5, giro: -5, ry: -8, rx: -2, fundo: 20, de: [-150, 20] },
  { x: 38.5, y: 61, l: 14.5, giro: 5, ry: 6, rx: -2, fundo: 24, de: [200, -60] },
];
const VAGAS_ESTREITAS: Vaga[] = [
  { x: 4.5, y: 43, l: 53, giro: -4, ry: 5, rx: 2, fundo: 0, de: [90, 70] },
  { x: 61, y: 41, l: 33, giro: 5, ry: -5, rx: 2, fundo: 0, atras: true, de: [10, 160] },
  { x: 3.5, y: 77, l: 29, giro: 4, ry: 4, rx: -2, fundo: 0, de: [230, -40] },
  { x: 32.5, y: 80, l: 25, giro: -5, ry: 3, rx: -2, fundo: 0, de: [150, -60] },
];

// Para onde o Paulo ergue o braço em cada vaga, na mesma ordem das vagas.
const GESTOS_LARGOS: GestoMaestro[] = ["diagonal-esq", "cima", "diagonal-dir", "lado-dir", "lado-esq"];
const GESTOS_ESTREITOS: GestoMaestro[] = ["diagonal-esq", "cima", "lado-esq", "lado-esq"];

/** Quantos cartões cabem no topo. */
export const quantasVagas = (larga: boolean) => (larga ? VAGAS_LARGAS : VAGAS_ESTREITAS).length;
/** Os gestos que o topo usa nesta largura de tela. */
export const gestosEmUso = (larga: boolean): GestoMaestro[] => (larga ? GESTOS_LARGOS : GESTOS_ESTREITOS);
/** O gesto do Paulo para o cartão da vaga `indice`. */
export const gestoDaVaga = (indice: number, larga: boolean): GestoMaestro | null => (larga ? GESTOS_LARGOS : GESTOS_ESTREITOS)[indice] ?? null;

interface Props {
  /** As publicações mais recentes, a mais nova primeiro */
  posts: Novidade[];
  larga: boolean;
  reduzido: boolean;
  onEscolher: (id: string) => void;
  /** O cartão escolhido agora (pelo mouse, pelo foco ou pela vez): é o que levita */
  ativo?: string | null;
  /** O mouse entrou num cartão (ou o foco chegou nele) */
  aoPassar?: (id: string | null) => void;
  /** O Paulo: fica na frente dos cartões, para a mão erguida aparecer sobre o cartão escolhido */
  children?: ReactNode;
}

/**
 * Os cartões das publicações mais recentes soltos no ar em volta do Paulo: cada cartão é a capa de uma
 * publicação, e tocar nele abre a publicação. A mais nova é a maior. Os cartões flutuam devagar e, com
 * mouse, o conjunto acompanha o ponteiro em profundidade. O cartão `ativo` levita: sobe, se endireita, cresce
 * e acende, enquanto o Paulo ergue o braço para ele. É HTML e CSS (sem WebGL): funciona em qualquer aparelho.
 * A entrada é animação de CSS de propósito: com a escala animada por JavaScript o Chrome desenhava o
 * cartão pequeno e o esticava, e o texto ficava serrilhado.
 */
export function CartoesNoAr({ posts, larga, reduzido, onEscolher, ativo = null, aoPassar, children }: Props) {
  const palco = useRef<HTMLDivElement>(null);
  const vagas = larga ? VAGAS_LARGAS : VAGAS_ESTREITAS;
  const cartoes = posts.slice(0, vagas.length).map((post, i) => ({ post, vaga: vagas[i], i }));

  // Com mouse, o palco guarda a posição do ponteiro em --px e --py (de -1 a 1) e cada cartão anda conforme o fundo.
  useEffect(() => {
    const el = palco.current;
    if (!el || reduzido || !larga) return;
    let alvoX = 0;
    let alvoY = 0;
    let x = 0;
    let y = 0;
    let quadro = 0;
    const passo = () => {
      x += (alvoX - x) * 0.08;
      y += (alvoY - y) * 0.08;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      quadro = Math.abs(alvoX - x) + Math.abs(alvoY - y) > 0.002 ? requestAnimationFrame(passo) : 0;
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      alvoX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      alvoY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!quadro) quadro = requestAnimationFrame(passo);
    };
    const sair = () => {
      alvoX = 0;
      alvoY = 0;
      if (!quadro) quadro = requestAnimationFrame(passo);
    };
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", sair);
    return () => {
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", sair);
      cancelAnimationFrame(quadro);
    };
  }, [reduzido, larga]);

  const desenhar = (lado: "atras" | "frente") =>
    cartoes
      .filter((c) => !!c.vaga.atras === (lado === "atras"))
      .map(({ post, vaga, i }) => (
        <Cartao key={post.id} post={post} vaga={vaga} ordem={i} destaque={i === 0} ativo={ativo === post.id} onEscolher={onEscolher} aoPassar={aoPassar} />
      ));

  return (
    <div ref={palco} className="absolute inset-0" style={{ "--px": 0, "--py": 0 } as CSSProperties}>
      {desenhar("atras")}
      {desenhar("frente")}
      {children}
    </div>
  );
}

function Cartao({
  post,
  vaga,
  ordem,
  destaque,
  ativo,
  onEscolher,
  aoPassar,
}: {
  post: Novidade;
  vaga: Vaga;
  ordem: number;
  destaque: boolean;
  ativo: boolean;
  onEscolher: (id: string) => void;
  aoPassar?: (id: string | null) => void;
}) {
  const categoria = categoriaDe(post.categoria);
  const Icone = categoria.icone;
  const imagem = miniaturaDaCapa(post);
  const temVideo = post.midias.some((m) => m.tipo === "video");

  return (
    // 1. o lugar e o passo com o mouse
    <div
      className={cn("absolute aspect-[4/3]", ativo ? "z-[5]" : destaque ? "z-[3]" : "z-[2]", "focus-within:z-[5]")}
      style={{
        left: `${vaga.x}%`,
        top: `${vaga.y}%`,
        width: `${vaga.l}%`,
        transform: `translate3d(calc(var(--px) * ${vaga.fundo}px), calc(var(--py) * ${vaga.fundo * 0.6}px), 0)`,
      }}
    >
      {/* 2. a entrada: sai de perto do Paulo, como se ele tivesse soltado o cartão */}
      <div
        className="h-full w-full animate-soltar-cartao motion-reduce:animate-none"
        style={{ "--de-x": `${vaga.de[0]}%`, "--de-y": `${vaga.de[1]}%`, "--de-giro": `${vaga.giro * 4}deg`, animationDelay: `${0.35 + ordem * 0.11}s` } as CSSProperties}
      >
        {/* 3. o vaivém no ar, cada um no seu tempo */}
        <div
          className="h-full w-full animate-flutuar-cartao motion-reduce:animate-none"
          style={
            {
              "--sobe": `${-(5 + (ordem % 3) * 2.5)}px`,
              "--balanco": `${ordem % 2 ? -1.2 : 1.2}deg`,
              animationDuration: `${5.2 + ordem * 0.9}s`,
              animationDelay: `${-ordem * 1.3}s`,
            } as CSSProperties
          }
        >
          {/* 4. o cartão: deitado e virado no espaço; escolhido, ele levita: sobe, se endireita, cresce e acende */}
          <button
            type="button"
            onClick={() => onEscolher(post.id)}
            onPointerEnter={(e) => e.pointerType === "mouse" && aoPassar?.(post.id)}
            onPointerLeave={() => aoPassar?.(null)}
            onFocus={() => aoPassar?.(post.id)}
            onBlur={() => aoPassar?.(null)}
            data-ativo={ativo}
            aria-label={`${destaque ? "A mais nova: " : ""}${post.titulo}${post.lida ? "" : " (ainda não vista)"}`}
            style={{ "--giro": `${vaga.giro}deg`, "--ry": `${vaga.ry}deg`, "--rx": `${vaga.rx}deg` } as CSSProperties}
            className={cn(
              "group relative block h-full w-full rounded-[13%/17%] bg-secondary-foreground p-[3.2%] text-left outline-none",
              "[transform:perspective(900px)_rotateZ(var(--giro))_rotateY(var(--ry))_rotateX(var(--rx))] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)]",
              "data-[ativo=true]:[transform:perspective(900px)_translateY(-9%)_rotateZ(0deg)_rotateY(0deg)_rotateX(0deg)_scale(1.1)] focus-visible:[transform:perspective(900px)_translateY(-9%)_rotateZ(0deg)_rotateY(0deg)_rotateX(0deg)_scale(1.1)]",
              "focus-visible:ring-2 focus-visible:ring-secondary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-secondary active:duration-100 motion-reduce:transition-none",
              destaque
                ? "shadow-[0_0_0_2px_hsl(var(--primary)/0.65),0_0_44px_4px_hsl(var(--primary)/0.5),0_22px_34px_-14px_hsl(var(--rios-blue-deep)/0.95)]"
                : "shadow-[0_18px_30px_-12px_hsl(var(--rios-blue-deep)/0.95),0_3px_8px_hsl(var(--rios-blue-deep)/0.5)]",
              "data-[ativo=true]:shadow-[0_0_0_2px_hsl(var(--primary)/0.9),0_0_56px_10px_hsl(var(--primary)/0.6),0_44px_46px_-18px_hsl(var(--rios-blue-deep)/0.95)]",
            )}
          >
            {/* a borda é creme: branco com um véu de terracota */}
            <span className="pointer-events-none absolute inset-0 rounded-[inherit] bg-primary/15" aria-hidden="true" />
            <span className="relative block h-full w-full overflow-hidden rounded-[10.5%/14%] bg-secondary">
              {imagem ? (
                <img src={imagem} alt="" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover" />
              ) : (
                // sem foto: a cor do assunto, com o ícone e o nome
                <span className="flex h-full w-full flex-col justify-between p-[8%]" style={{ backgroundColor: `hsl(var(${categoria.token}))` }} aria-hidden="true">
                  <span className="absolute inset-0 bg-gradient-to-br from-secondary-foreground/20 via-transparent to-secondary/55" />
                  <Icone className={cn("relative text-secondary-foreground", destaque ? "h-7 w-7" : "h-5 w-5")} strokeWidth={1.8} />
                  {!destaque && <span className="relative line-clamp-2 text-[10px] font-semibold leading-tight text-secondary-foreground lg:line-clamp-3">{post.titulo}</span>}
                </span>
              )}

              {temVideo && (
                <span
                  className={cn(
                    "absolute z-[1] flex items-center justify-center rounded-full bg-secondary/80 text-secondary-foreground ring-1 ring-secondary-foreground/40",
                    destaque ? "bottom-[7%] right-[5%] h-8 w-8 sm:h-9 sm:w-9" : "bottom-[8%] right-[6%] h-5 w-5 transition-opacity duration-200 group-focus-visible:opacity-0 group-data-[ativo=true]:opacity-0",
                  )}
                  aria-hidden="true"
                >
                  <Play className={cn("translate-x-[1px] fill-current", destaque ? "h-4 w-4" : "h-2.5 w-2.5")} />
                </span>
              )}

              {/* o nome: sempre na mais nova; nas outras, quando o cartão é o escolhido */}
              <span
                className={cn(
                  "absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-secondary via-secondary/75 to-transparent text-secondary-foreground transition-opacity duration-200",
                  destaque ? cn("pb-[5%] pl-[6%] pt-[16%]", temVideo ? "pr-[22%]" : "pr-[6%]") : cn("px-[7%] pb-[6%] pt-[20%] opacity-0", imagem && "group-focus-visible:opacity-100 group-data-[ativo=true]:opacity-100"),
                )}
                aria-hidden="true"
              >
                {destaque && (
                  <span className="mb-0.5 flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-secondary-foreground/80 sm:text-[10px]">
                    <Icone className="h-3 w-3" />
                    {categoria.rotulo}
                  </span>
                )}
                <span className={cn("line-clamp-2 font-semibold leading-tight", destaque ? "text-[11px] sm:text-[13px]" : "text-[10px]")}>{post.titulo}</span>
              </span>
            </span>

            {/* publicação ainda não vista: o ponto aceso no canto */}
            {!post.lida && (
              <span className={cn("absolute right-[5%] top-[6%] flex", destaque ? "h-3.5 w-3.5" : "h-2.5 w-2.5")} aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70 motion-reduce:hidden" />
                <span className="relative inline-flex h-full w-full rounded-full bg-primary ring-2 ring-secondary-foreground" />
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
