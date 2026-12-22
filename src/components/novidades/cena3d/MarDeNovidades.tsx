import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { criarMar } from "./marCena";

export interface BarcoDoHero {
  id: string;
  titulo: string;
  imagem: string | null;
  token: string;
  nova: boolean;
}

interface Props {
  /** As publicações mais recentes, a primeira na frente (no máximo cinco viram barco) */
  barcos: BarcoDoHero[];
  /** Faixa da largura (0 a 1) em que os barcos navegam; o resto fica livre para o título e o Paulo */
  faixa?: [number, number];
  /** Onde fica o sol (ou a lua), em fração da largura (0 a 1) */
  astroEm?: number;
  /** Mostra sempre o nome da publicação do barco da frente (nos outros, só com o mouse em cima) */
  rotuloDaFrente?: boolean;
  onEscolher: (id: string) => void;
  /** O aparelho não desenhou a cena: quem chamou mostra o fundo parado */
  aoFalhar?: () => void;
  className?: string;
}

/**
 * Casca em React do mar das novidades: monta a cena, desmonta ao sair e põe
 * por cima, em HTML, o nome da publicação de cada barco.
 */
export default function MarDeNovidades({ barcos, faixa, astroEm, rotuloDaFrente = true, onEscolher, aoFalhar, className }: Props) {
  const reduzido = !!useReducedMotion();
  const caixa = useRef<HTMLDivElement>(null);
  const rotulos = useRef(new Map<string, HTMLElement>());
  const [sobre, setSobre] = useState<string | null>(null);
  const escolher = useRef(onEscolher);
  escolher.current = onEscolher;
  const falhar = useRef(aoFalhar);
  falhar.current = aoFalhar;

  const de = faixa?.[0];
  const ate = faixa?.[1];
  const chave = barcos.map((b) => `${b.id}:${b.imagem ?? ""}:${b.token}:${b.nova ? 1 : 0}`).join("|");

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const cena = criarMar(el, barcos, {
      reduzido,
      faixa: de != null && ate != null ? [de, ate] : undefined,
      astroEm,
      aoEscolher: (id) => escolher.current(id),
      aoPassar: setSobre,
      aoPosicionar: (id, x, y, visivel) => {
        const rotulo = rotulos.current.get(id);
        if (!rotulo) return;
        rotulo.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        rotulo.style.visibility = visivel ? "visible" : "hidden";
      },
    });
    if (!cena) {
      falhar.current?.();
      return;
    }
    return () => cena.destruir();
    // a cena é refeita quando a lista muda; `barcos` entra pela chave
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave, reduzido, de, ate, astroEm]);

  return (
    <div className={cn("absolute inset-0", className)}>
      <div ref={caixa} className="absolute inset-0" />
      {/* z-20: o nome do barco fica por cima do balão do Paulo e do título, que também estão sobre a cena */}
      <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
        {barcos.map((b, i) => (
          <div
            key={b.id}
            ref={(el) => {
              if (el) rotulos.current.set(b.id, el);
              else rotulos.current.delete(b.id);
            }}
            style={{ visibility: "hidden" }}
            className={cn("absolute left-0 top-0 transition-opacity duration-200 will-change-transform", (rotuloDaFrente && i === 0) || sobre === b.id ? "opacity-100" : "opacity-0")}
          >
            {/* claro sobre o céu e o mar, nos dois temas */}
            {b.titulo && (
              <span className="mb-1 flex max-w-[8.75rem] items-center gap-1.5 rounded-full bg-secondary-foreground px-2.5 py-1 text-[11px] font-semibold leading-tight text-secondary shadow-lg sm:max-w-[11.5rem]">
                {b.nova && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
                <span className="truncate">{b.titulo}</span>
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
