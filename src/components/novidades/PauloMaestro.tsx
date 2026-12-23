import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Os gestos do Paulo: para onde ele ergue o braço. */
export type GestoMaestro = "diagonal-esq" | "cima" | "diagonal-dir" | "lado-dir" | "lado-esq";

/**
 * Cada gesto é uma tira de 11 quadros (do repouso ao braço erguido), recortada de um clipe animado do
 * Paulo. `mao` é onde a mão fica no último quadro, em fração da caixa. As tiras saem de
 * `motion/paulo-gestos/recortar.py`.
 */
const GESTOS: Record<GestoMaestro, { mao: [number, number] }> = {
  "diagonal-esq": { mao: [0.176, 0.162] },
  cima: { mao: [0.43, 0.09] },
  "diagonal-dir": { mao: [0.824, 0.162] },
  "lado-dir": { mao: [0.933, 0.514] },
  "lado-esq": { mao: [0.067, 0.514] },
};
const NOMES = Object.keys(GESTOS) as GestoMaestro[];
const QUADROS = 11;
const ULTIMO = QUADROS - 1;
/** O repouso é o primeiro quadro desta tira. */
const REPOUSO: GestoMaestro = "diagonal-esq";
/** Tempo de cada quadro: o braço sobe em menos de meio segundo. */
const PASSO_MS = 40;
/** Para trocar de cartão o braço desce pulando quadros. */
const QUADROS_NA_DESCIDA = 3;

const tira = (gesto: GestoMaestro, pequeno: boolean) => `/feed/paulo/${gesto}-${pequeno ? "p" : "g"}.webp`;

interface Props {
  /** Para onde ele ergue o braço agora; sem gesto, fica em repouso */
  gesto: GestoMaestro | null;
  /** Os gestos que esta tela usa: só as tiras deles são baixadas */
  usados?: GestoMaestro[];
  /** Tiras menores, para o celular */
  pequeno?: boolean;
  /** Sem animação: fica no quadro de repouso */
  parado?: boolean;
  className?: string;
}

/**
 * O Mini Paulo que rege os cartões: não fala, só ergue o braço na direção do cartão escolhido, como quem
 * faz o cartão levitar. Trocar de cartão desce o braço depressa e sobe o outro. É imagem com
 * transparência trocada quadro a quadro (sem vídeo nem WebGL), então funciona em qualquer aparelho.
 */
export function PauloMaestro({ gesto, usados = NOMES, pequeno = false, parado = false, className }: Props) {
  const lista = NOMES.filter((nome) => nome === REPOUSO || usados.includes(nome));
  const chave = lista.join(" ");
  const tiras = useRef<Partial<Record<GestoMaestro, HTMLDivElement | null>>>({});
  const brilho = useRef<HTMLDivElement>(null);
  const estado = useRef({ atual: null as GestoMaestro | null, quadro: 0, alvo: null as GestoMaestro | null, pedido: 0, ultimo: 0 });
  const [pronto, setPronto] = useState(false);

  // Aparece quando o repouso carregou; as outras tiras vêm logo depois, para o primeiro gesto não engasgar.
  useEffect(() => {
    let vivo = true;
    const primeira = new Image();
    primeira.onload = primeira.onerror = () => vivo && setPronto(true);
    primeira.src = tira(REPOUSO, pequeno);
    const depois = window.setTimeout(() => {
      for (const nome of chave.split(" ") as GestoMaestro[]) if (nome !== REPOUSO) new Image().src = tira(nome, pequeno);
    }, 500);
    return () => {
      vivo = false;
      window.clearTimeout(depois);
    };
  }, [pequeno, chave]);

  useEffect(() => {
    const s = estado.current;

    const pintar = () => {
      const visivel = s.atual ?? REPOUSO;
      for (const nome of NOMES) {
        const el = tiras.current[nome];
        if (!el) continue;
        el.style.visibility = nome === visivel ? "visible" : "hidden";
        if (nome === visivel) el.style.backgroundPositionX = `${(s.quadro / ULTIMO) * 100}%`;
      }
      const luz = brilho.current;
      if (luz) {
        const erguido = !!s.atual && s.atual === s.alvo && s.quadro === ULTIMO;
        if (erguido && s.atual) {
          luz.style.left = `${GESTOS[s.atual].mao[0] * 100}%`;
          luz.style.top = `${GESTOS[s.atual].mao[1] * 100}%`;
        }
        luz.style.opacity = erguido ? "1" : "0";
      }
    };

    const passo = (agora: number) => {
      s.pedido = 0;
      if (agora - s.ultimo < PASSO_MS) {
        s.pedido = requestAnimationFrame(passo);
        return;
      }
      s.ultimo = agora;
      if (s.atual === s.alvo) {
        if (!s.atual || s.quadro >= ULTIMO) {
          pintar();
          return; // chegou: pára até o próximo pedido
        }
        s.quadro += 1;
      } else if (s.atual && s.quadro > 0) {
        s.quadro = Math.max(0, s.quadro - QUADROS_NA_DESCIDA);
      } else {
        s.atual = s.alvo;
        s.quadro = s.alvo ? 1 : 0;
      }
      pintar();
      s.pedido = requestAnimationFrame(passo);
    };

    s.alvo = parado ? null : gesto;
    if (parado) {
      s.atual = null;
      s.quadro = 0;
      pintar();
    } else if (!s.pedido) {
      s.pedido = requestAnimationFrame(passo);
    }
    return () => {
      cancelAnimationFrame(s.pedido);
      s.pedido = 0;
    };
  }, [gesto, parado]);

  return (
    <div className={cn("transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none", pronto ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0", className)} aria-hidden="true">
      {/* a respiração: um vaivém bem leve do corpo todo */}
      <div className="absolute inset-0 origin-bottom animate-respirar motion-reduce:animate-none">
        {/* a luz na mão erguida: é ela que "segura" o cartão no ar */}
        <div
          ref={brilho}
          className="absolute h-[26%] w-[22%] -translate-x-1/2 -translate-y-[62%] rounded-full bg-primary/55 opacity-0 blur-xl transition-opacity duration-300 motion-reduce:hidden"
        />
        {lista.map((nome) => (
          <div
            key={nome}
            ref={(el) => {
              tiras.current[nome] = el;
            }}
            className="absolute inset-0 bg-no-repeat"
            style={{
              backgroundImage: `url(${tira(nome, pequeno)})`,
              backgroundSize: `${QUADROS * 100}% 100%`,
              backgroundPositionX: "0%",
              visibility: nome === REPOUSO ? "visible" : "hidden",
            }}
          />
        ))}
      </div>
    </div>
  );
}
