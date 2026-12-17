import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { COR, colunaArredondada, Dica, Legenda, LinhaDica, tetoRedondo, useLargura, useNaTela } from "@/components/resultados/graficos";
import { nomeDoMes, reais, reaisCurto } from "@/lib/resultadosImovel";
import type { AnoCalculado, MesAnual } from "@/lib/relatorioAnual";

// Uma cor só, em três forças: quanto mais cheia, mais definitivo o valor.
const FORCA = {
  fechado: COR.serie1,
  realizado: "hsl(var(--grafico-1) / 0.62)",
  previsto: "hsl(var(--grafico-1) / 0.28)",
};

interface Props {
  calc: AnoCalculado;
  selecionado: number | null;
  onSelecionar: (mes0: number) => void;
}

/** Líquido do proprietário por mês, empilhado por situação. Tocar num mês abre as reservas dele na tabela. */
export function GraficoDoAno({ calc, selecionado, onSelecionar }: Props) {
  const [ref, largura] = useLargura<HTMLDivElement>();
  const visivel = useNaTela(ref);
  const [ativo, setAtivo] = useState<number | null>(null);
  const { meses, ano } = calc;

  const ALTURA_PLOT = 180;
  const TOPO = 22;
  const BASE = 24;
  const EIXO = largura < 420 ? 60 : 72;
  const altura = TOPO + ALTURA_PLOT + BASE;
  const faixa = Math.max(0, largura - EIXO - 4) / 12;
  const barra = Math.min(26, Math.max(8, faixa * 0.58));

  const maximo = useMemo(() => tetoRedondo(Math.max(1, ...meses.map((m) => m.total.liquido))), [meses]);
  const maior = meses.reduce((a, m) => (m.total.liquido > a.total.liquido ? m : a), meses[0]);
  const y = (v: number) => TOPO + ALTURA_PLOT - (v / maximo) * ALTURA_PLOT;

  const partes = (m: MesAnual) =>
    (["fechado", "realizado", "previsto"] as const).map((id) => ({ id, valor: m[id].liquido })).filter((p) => p.valor > 0);

  return (
    <div>
      <Legenda
        className="mb-3"
        itens={[
          ...(calc.fechado.reservas > 0 ? [{ cor: FORCA.fechado, rotulo: "Mês fechado" }] : []),
          ...(calc.realizado.reservas > 0 ? [{ cor: FORCA.realizado, rotulo: "Em aberto" }] : []),
          ...(calc.previsto.reservas > 0 ? [{ cor: FORCA.previsto, rotulo: "A acontecer" }] : []),
        ]}
      />
      <div ref={ref} className="relative w-full" style={{ height: altura }}>
        {largura > 0 && (
          <svg width={largura} height={altura} role="img" aria-label={`Líquido do proprietário por mês em ${ano}`}>
            {[0, 0.5, 1].map((f) => (
              <g key={f}>
                <line x1={EIXO} x2={largura} y1={y(f * maximo)} y2={y(f * maximo)} stroke={COR.grade} strokeWidth={1} />
                <text x={EIXO - 8} y={y(f * maximo) + 4} textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
                  {reaisCurto(f * maximo)}
                </text>
              </g>
            ))}

            {meses.map((m, i) => {
              const cx = EIXO + faixa * i + faixa / 2;
              const pilha = partes(m);
              let acumulado = 0;
              return (
                <g key={m.mes0}>
                  {(ativo === i || selecionado === i) && (
                    <rect
                      x={EIXO + faixa * i + 1}
                      y={TOPO - 10}
                      width={Math.max(0, faixa - 2)}
                      height={ALTURA_PLOT + 10}
                      rx={6}
                      fill={selecionado === i ? "hsl(var(--primary) / 0.08)" : "hsl(var(--foreground) / 0.05)"}
                    />
                  )}
                  {visivel &&
                    pilha.map((p, n) => {
                      acumulado += p.valor;
                      const vao = n > 0 ? 2 : 0;
                      return (
                        <path
                          key={p.id}
                          d={colunaArredondada(cx - barra / 2, y(acumulado), barra, Math.max(1, (p.valor / maximo) * ALTURA_PLOT - vao), n === pilha.length - 1 ? 4 : 0)}
                          fill={FORCA[p.id]}
                          className="origin-bottom animate-crescer-barra motion-reduce:animate-none"
                          style={{ transformBox: "fill-box", animationDelay: `${i * 30 + n * 80}ms` }}
                        />
                      );
                    })}
                  {visivel && m === maior && m.total.liquido > 0 && (
                    <text x={cx} y={y(m.total.liquido) - 7} textAnchor="middle" className="fill-foreground text-[11px] font-semibold tabular-nums">
                      {reaisCurto(m.total.liquido)}
                    </text>
                  )}
                  <text
                    x={cx}
                    y={TOPO + ALTURA_PLOT + 17}
                    textAnchor="middle"
                    className={cn("text-[11px]", m.situacao === "aberto" || selecionado === i ? "fill-foreground font-semibold" : "fill-muted-foreground")}
                  >
                    {nomeDoMes(ano, m.mes0, false).slice(0, faixa < 26 ? 1 : 3)}
                  </text>
                  <rect
                    x={EIXO + faixa * i}
                    y={0}
                    width={faixa}
                    height={altura}
                    fill="transparent"
                    tabIndex={0}
                    role="button"
                    aria-label={`${nomeDoMes(ano, m.mes0)}: ${reais(m.total.liquido, 2)}. Ver reservas do mês.`}
                    className="cursor-pointer outline-none"
                    onPointerEnter={() => setAtivo(i)}
                    onPointerLeave={() => setAtivo((a) => (a === i ? null : a))}
                    onFocus={() => setAtivo(i)}
                    onBlur={() => setAtivo((a) => (a === i ? null : a))}
                    onClick={() => onSelecionar(i)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelecionar(i);
                      }
                    }}
                  />
                </g>
              );
            })}
          </svg>
        )}
        {ativo != null && (
          <Dica x={EIXO + faixa * ativo + faixa / 2} largura={largura} titulo={nomeDoMes(ano, ativo)}>
            {meses[ativo].total.reservas === 0 && <p className="text-muted-foreground">Sem reservas</p>}
            {meses[ativo].fechado.reservas > 0 && <LinhaDica cor={FORCA.fechado} rotulo="Fechado" valor={reais(meses[ativo].fechado.liquido)} />}
            {meses[ativo].realizado.reservas > 0 && <LinhaDica cor={FORCA.realizado} rotulo="Em aberto" valor={reais(meses[ativo].realizado.liquido)} />}
            {meses[ativo].previsto.reservas > 0 && <LinhaDica cor={FORCA.previsto} rotulo="A acontecer" valor={reais(meses[ativo].previsto.liquido)} />}
            {meses[ativo].total.reservas > 0 && <LinhaDica rotulo="Reservas" valor={String(meses[ativo].total.reservas)} />}
          </Dica>
        )}
      </div>
    </div>
  );
}
