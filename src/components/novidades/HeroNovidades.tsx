import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { lazyPage } from "@/lib/lazyPage";
import { categoriaDe, miniaturaDaCapa, type Novidade } from "@/lib/novidades";
import { suportaWebGL } from "@/components/resultados/cena3d/suporte";
import { PauloDeFilme, type ControlePaulo } from "@/components/resultados/paulo/PauloDeFilme";
import type { GestoPaulo } from "@/lib/falasDoPaulo";

// O three.js só é baixado por quem chega aqui e desenha WebGL.
// Faixa da largura em que os barcos navegam: em tela larga, entre o título e o Paulo.
const FAIXA_LARGA: [number, number] = [0.37, 0.78];
const FAIXA_ESTREITA: [number, number] = [0.08, 0.92];
const MarDeNovidades = lazyPage(() => import("./cena3d/MarDeNovidades"));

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

interface Fala {
  id: string;
  texto: string;
  gesto?: GestoPaulo;
  acao?: { rotulo: string; aoClicar: () => void };
}

/**
 * Topo do feed: o mar das novidades. Cada barquinho é uma das publicações
 * mais recentes, com a foto de capa na vela; tocar num deles leva à
 * publicação. Em tela larga o Mini Paulo (o dos vídeos) apresenta a mais nova.
 */
export function HeroNovidades({ nome, posts, naoLidas, onEscolher }: Props) {
  const reduzido = !!useReducedMotion();
  const larga = useTelaLarga();
  const [com3d, setCom3d] = useState(() => suportaWebGL());
  const recentes = useMemo(() => [...posts].sort((a, b) => (b.publicada_em ?? "").localeCompare(a.publicada_em ?? "")).slice(0, 5), [posts]);
  const maisNova = recentes[0];

  const barcos = useMemo(
    () =>
      recentes.map((p) => ({
        id: p.id,
        titulo: p.titulo,
        imagem: miniaturaDaCapa(p),
        token: categoriaDe(p.categoria).token,
        nova: !p.lida,
      })),
    [recentes],
  );

  const falas = useMemo<Fala[]>(() => {
    if (!maisNova) return [];
    const oi = nome ? `Oi, ${nome}!` : "Oi!";
    const lista: Fala[] = [
      {
        id: "oi",
        gesto: "greet",
        texto:
          naoLidas > 1
            ? `${oi} Chegaram ${naoLidas} novidades desde a sua última visita.`
            : naoLidas === 1
              ? `${oi} Chegou uma novidade desde a sua última visita.`
              : `${oi} Você está em dia com as novidades da RIOS.`,
      },
      {
        id: `nova-${maisNova.id}`,
        gesto: "point",
        texto: `A mais recente: "${maisNova.titulo}".`,
        acao: { rotulo: maisNova.midias.some((m) => m.tipo === "video") ? "Assistir" : "Ler agora", aoClicar: () => onEscolher(maisNova.id) },
      },
      { id: "barcos", gesto: "look", texto: "Cada barquinho ali é uma publicação. Toque em um para abrir." },
    ];
    return lista;
  }, [maisNova, naoLidas, nome, onEscolher]);

  return (
    <section aria-label="Destaques das novidades" className="relative isolate overflow-hidden rounded-3xl bg-secondary text-secondary-foreground shadow-lg">
      <div className="relative h-[26.5rem] lg:h-[30rem]">
        {/*
          No celular a cena fica embaixo do título; o céu dela termina no azul do tema, a mesma cor
          do fundo. Em tela larga ocupa a faixa inteira: título à esquerda, barcos no meio, Paulo à direita.
        */}
        <div className="absolute inset-x-0 bottom-0 h-[64%] lg:h-full">
          {com3d ? (
            <Suspense fallback={null}>
              <MarDeNovidades barcos={barcos} faixa={larga ? FAIXA_LARGA : FAIXA_ESTREITA} astroEm={larga ? undefined : 0.8} rotuloDaFrente={!larga} onEscolher={onEscolher} aoFalhar={() => setCom3d(false)} />
            </Suspense>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-secondary via-primary/35 to-secondary" aria-hidden="true" />
          )}
          {/* no celular a cena começa no meio da faixa: o topo dela se desfaz no azul do fundo */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-secondary to-transparent lg:hidden" aria-hidden="true" />
        </div>
        {/* em tela larga o título fica sobre o céu: o véu garante a leitura */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[44%] bg-gradient-to-r from-secondary via-secondary/75 to-transparent lg:block" aria-hidden="true" />

        <div className="pointer-events-none relative z-10 max-w-xl p-5 sm:p-7 lg:max-w-[24rem] lg:p-9">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary-foreground/70">RIOS Hospedagens</p>
          <h1 className="mt-1.5 text-[1.75rem] font-semibold leading-[1.1] tracking-tight sm:text-4xl">O que há de novo na RIOS</h1>
          <p className="mt-2 max-w-md text-sm text-secondary-foreground/85 sm:text-base">
            {naoLidas > 0 ? (
              <>
                <strong className="font-semibold text-secondary-foreground">{naoLidas === 1 ? "1 novidade" : `${naoLidas} novidades`}</strong> desde a sua última visita.
              </>
            ) : (
              "Você está em dia."
            )}{" "}
            <span className="hidden text-secondary-foreground/70 sm:inline">Cada barquinho é uma publicação.</span>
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

        {larga && falas.length > 0 && <PauloDasNovidades falas={falas} reduzido={reduzido} />}
      </div>
    </section>
  );
}

/** O Mini Paulo, de meio corpo, à direita do mar: dá oi e apresenta a publicação mais nova. */
function PauloDasNovidades({ falas, reduzido }: { falas: Fala[]; reduzido: boolean }) {
  const controle = useRef<ControlePaulo | null>(null);
  const [chegou, setChegou] = useState(false);
  const [indice, setIndice] = useState(0);
  const [mexeu, setMexeu] = useState(false);
  const total = falas.length;
  const fala = falas[Math.min(indice, total - 1)];

  const irPara = useCallback(
    (i: number) => {
      const proxima = falas[i];
      if (!proxima) return;
      setIndice(i);
      controle.current?.gesto(proxima.gesto ?? "fala");
    },
    [falas],
  );

  const seguinte = useCallback(() => {
    setMexeu(true);
    irPara(indice + 1 >= total ? Math.min(1, total - 1) : indice + 1);
  }, [indice, irPara, total]);

  // Depois do "oi", a segunda fala entra sozinha uma vez.
  useEffect(() => {
    if (!chegou || mexeu || indice !== 0 || total < 2) return;
    const espera = window.setTimeout(() => irPara(1), 5200);
    return () => window.clearTimeout(espera);
  }, [chegou, mexeu, indice, total, irPara]);

  if (!fala) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div className="absolute bottom-0 right-[2.5%] aspect-[4/5] h-[88%] [mask-image:linear-gradient(to_right,transparent,black_12%)]">
        <PauloDeFilme controle={controle} parado={reduzido} aoChegar={() => setChegou(true)} className="absolute inset-0" />
        {chegou && (
          <button
            type="button"
            onClick={seguinte}
            aria-label="Paulo: ouvir a próxima fala"
            className="pointer-events-auto absolute inset-y-0 left-[30%] right-[4%] rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-foreground/70"
          />
        )}
      </div>

      <AnimatePresence>
        {chegou && (
          <motion.div
            key="balao"
            role="status"
            initial={reduzido ? false : { opacity: 0, scale: 0.7, x: 16 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            style={{ transformOrigin: "100% 30%" }}
            className="pointer-events-auto absolute right-[27%] top-[5%] w-[15rem] rounded-2xl xl:w-[17rem] bg-secondary-foreground px-4 py-3 text-secondary shadow-xl ring-1 ring-secondary/10"
          >
            <span className="absolute -right-1.5 top-7 h-3.5 w-3.5 rotate-45 rounded-[3px] bg-secondary-foreground" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={fala.id}
                initial={reduzido ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduzido ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="relative line-clamp-3 text-sm font-medium leading-snug"
              >
                {fala.texto}
              </motion.p>
            </AnimatePresence>
            <div className="relative mt-2.5 flex items-center gap-2">
              {fala.acao && (
                <button
                  type="button"
                  onClick={() => {
                    setMexeu(true);
                    fala.acao?.aoClicar();
                  }}
                  className="whitespace-nowrap rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground transition-transform hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-1 active:scale-[0.97] motion-reduce:transition-none"
                >
                  {fala.acao.rotulo}
                </button>
              )}
              {total > 1 && (
                <button
                  type="button"
                  onClick={seguinte}
                  className="ml-auto inline-flex items-center gap-0.5 rounded-full py-1 pl-2 pr-1 text-[11px] font-semibold text-secondary/75 transition-colors hover:bg-secondary/10 hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40"
                >
                  <span className="sr-only">Próxima fala. </span>
                  <span aria-hidden="true" className="flex items-center gap-[3px] pr-0.5">
                    {falas.map((f, i) => (
                      <span key={f.id} className={cn("h-1 rounded-full transition-all", i === indice ? "w-2.5 bg-secondary" : "w-1 bg-secondary/30")} />
                    ))}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
