import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { Novidade } from "@/lib/novidades";
import { CartoesNoAr, gestoDaVaga, gestosEmUso, quantasVagas } from "./CartoesNoAr";
import { PauloMaestro } from "./PauloMaestro";

interface Props {
  /** Primeiro nome de quem está vendo */
  nome: string;
  /** Publicações, a mais recente primeiro */
  posts: Novidade[];
  naoLidas: number;
  onEscolher: (id: string) => void;
}

function useTelaLarga(): boolean {
  const [larga, setLarga] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const midia = window.matchMedia("(min-width: 1024px)");
    const ler = () => setLarga(midia.matches);
    midia.addEventListener("change", ler);
    return () => midia.removeEventListener("change", ler);
  }, []);
  return larga;
}

/** Sem mouse em cima, o Paulo passa de cartão em cartão neste ritmo. */
const VEZ_MS = 3400;
/** A primeira vez espera os cartões terminarem de chegar. */
const PRIMEIRA_VEZ_MS = 1900;

/**
 * Topo do feed: os cartões das publicações mais recentes soltos no ar em volta do Mini Paulo. Cada cartão
 * é a capa de uma publicação e tocar nele leva a ela; a mais nova é a maior, com o brilho quente. O Paulo
 * não fala: ergue o braço para o cartão escolhido e o cartão levita, como se ele o controlasse no ar. Com
 * o mouse (ou o foco) num cartão, é esse o escolhido; sem isso, ele passa de um em um sozinho.
 */
export function HeroNovidades({ nome, posts, naoLidas, onEscolher }: Props) {
  const reduzido = !!useReducedMotion();
  const larga = useTelaLarga();
  const recentes = useMemo(() => [...posts].sort((a, b) => (b.publicada_em ?? "").localeCompare(a.publicada_em ?? "")).slice(0, 5), [posts]);
  const maisNova = recentes[0];

  const visiveis = Math.min(recentes.length, quantasVagas(larga));
  const [apontado, setApontado] = useState<string | null>(null);
  const [vez, setVez] = useState(-1);

  // Sem mouse em cima, a vez anda sozinha de cartão em cartão; com a aba escondida, espera.
  useEffect(() => {
    if (reduzido || visiveis === 0 || apontado) return;
    const espera = window.setTimeout(() => !document.hidden && setVez((v) => (v + 1) % visiveis), vez < 0 ? PRIMEIRA_VEZ_MS : VEZ_MS);
    const voltar = () => !document.hidden && setVez((v) => (v + 1) % visiveis);
    document.addEventListener("visibilitychange", voltar);
    return () => {
      window.clearTimeout(espera);
      document.removeEventListener("visibilitychange", voltar);
    };
  }, [reduzido, visiveis, apontado, vez]);

  const ativo = apontado ?? (reduzido ? null : (recentes[vez % Math.max(1, visiveis)]?.id ?? null));
  const indiceAtivo = ativo ? recentes.findIndex((p) => p.id === ativo) : -1;
  const gesto = indiceAtivo >= 0 && indiceAtivo < visiveis ? gestoDaVaga(indiceAtivo, larga) : null;

  return (
    <section aria-label="Destaques das novidades" className="relative isolate overflow-hidden rounded-3xl bg-secondary text-secondary-foreground shadow-lg">
      <div className="relative h-[30rem]">
        <FundoDoTopo />

        <CartoesNoAr posts={recentes} larga={larga} reduzido={reduzido} onEscolher={onEscolher} ativo={ativo} aoPassar={setApontado}>
          {/* o Paulo fica na frente dos cartões (a mão erguida aparece sobre o escolhido) e deixa o toque passar */}
          <div
            className="pointer-events-none absolute bottom-0 right-[-13%] z-[6] aspect-[1.159] h-[50%] lg:left-[71%] lg:right-auto lg:h-[86%] lg:-translate-x-1/2"
            style={{ translate: "calc(var(--px) * -5px) 0" }}
          >
            <PauloMaestro gesto={gesto} usados={gestosEmUso(larga)} pequeno={!larga} parado={reduzido} className="absolute inset-0" />
          </div>
        </CartoesNoAr>

        <div className="pointer-events-none relative z-10 max-w-xl p-5 sm:p-7 lg:max-w-[22rem] lg:p-9">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary-foreground/70">RIOS Hospedagens</p>
          <h1 className="mt-1.5 text-[1.75rem] font-semibold leading-[1.1] tracking-tight sm:text-4xl">O que há de novo na RIOS</h1>
          <p className="mt-2 max-w-md text-sm text-secondary-foreground/85 sm:text-base">
            {nome && <span className="hidden lg:inline">Oi, {nome}! </span>}
            {naoLidas > 0 ? (
              <>
                <strong className="font-semibold text-secondary-foreground">{naoLidas === 1 ? "1 novidade" : `${naoLidas} novidades`}</strong> desde a sua última visita.
              </>
            ) : (
              "Você está em dia."
            )}{" "}
            {recentes.length > 1 && <span className="hidden text-secondary-foreground/70 sm:inline">Toque em um cartão para abrir.</span>}
          </p>
          {maisNova && (
            <button
              type="button"
              onClick={() => onEscolher(maisNova.id)}
              className="pointer-events-auto mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-md transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-foreground/80 active:scale-[0.98] motion-reduce:transition-none"
            >
              Ver a mais nova
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** O fundo da faixa: um clarão quente atrás do Paulo e os fios de água dos nossos vídeos. */
function FundoDoTopo() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute bottom-[-22%] left-[70%] h-[70%] w-[80%] -translate-x-1/2 rounded-[50%] bg-primary/20 blur-3xl lg:left-[71%] lg:h-[85%] lg:w-[46%]" />
      <svg className="absolute inset-0 h-full w-full text-secondary-foreground" viewBox="0 0 1120 480" preserveAspectRatio="none" fill="none">
        <path d="M-20 92 C 180 40, 360 150, 560 96 S 940 30, 1140 104" stroke="currentColor" strokeOpacity="0.07" strokeWidth="1.2" />
        <path d="M-20 214 C 200 170, 330 262, 540 214 S 900 150, 1140 226" stroke="currentColor" strokeOpacity="0.05" strokeWidth="1.2" />
        <path d="M-20 372 C 160 330, 380 420, 600 366 S 960 318, 1140 388" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1.2" />
        <path d="M-20 446 C 220 410, 420 470, 640 438 S 980 402, 1140 452" stroke="currentColor" strokeOpacity="0.04" strokeWidth="1.2" />
      </svg>
      <svg className="absolute inset-0 hidden h-full w-full text-primary lg:block" viewBox="0 0 1120 480" preserveAspectRatio="none" fill="none">
        <path d="M452 52 C 492 42, 522 46, 554 56" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M820 198 C 852 190, 880 190, 906 196" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M96 386 C 130 378, 160 380, 188 388" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}
