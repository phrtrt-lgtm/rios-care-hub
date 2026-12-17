import { useRef, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AlertTriangle, BedDouble, CalendarCheck, Download, Loader2, Moon, Percent, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BarraDeCanais } from "@/components/resultados/graficos";
import { Cartao, Cifra, Revelar, useContagem } from "@/components/resultados/blocos";
import { capaGrande, pct, reais } from "@/lib/resultadosImovel";
import { coletaEmDia } from "@/lib/coletaHostex";
import {
  comissoesAplicadas,
  dataCurta,
  notasDoRelatorio,
  ultimoDiaDoAno,
  type AnoCalculado,
  type DadosAnuais,
  type ImovelAnual,
} from "@/lib/relatorioAnual";
import { GraficoDoAno } from "./GraficoDoAno";
import { TabelaDoAno } from "./TabelaDoAno";

interface Props {
  dados: DadosAnuais;
  calc: AnoCalculado;
  imoveis: ImovelAnual[];
  gerando: boolean;
  onBaixar: () => void;
}

/** O corpo do relatório anual: topo, conta, mês a mês, canais, imóveis e notas. */
export function RelatorioDoAno({ dados, calc, imoveis, gerando, onBaixar }: Props) {
  const [mesAberto, setMesAberto] = useState<number | null>(null);
  const tabela = useRef<HTMLDivElement>(null);
  const varios = imoveis.length > 1;

  const abrirPeloGrafico = (mes0: number) => {
    if (calc.meses[mes0].situacao === "vazio") return;
    setMesAberto(mes0);
    // Espera a linha abrir para rolar até ela
    requestAnimationFrame(() => {
      const linha = [`mes-${mes0 + 1}`, `mes-m-${mes0 + 1}`].map((id) => document.getElementById(id)).find((el) => el?.offsetParent);
      (linha ?? tabela.current)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const { ateHoje, total } = calc;
  const comissoes = comissoesAplicadas(imoveis);

  return (
    <>
      {calc.emAndamento && !coletaEmDia(dados.coletado_em) && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-3.5 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <p>As reservas mais recentes ainda não chegaram aqui. Os meses fechados não mudam; o mês em aberto pode estar incompleto.</p>
        </div>
      )}

      <Topo dados={dados} calc={calc} imoveis={imoveis} gerando={gerando} onBaixar={onBaixar} />

      <Revelar className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Cifra rotulo="Reservas" valor={ateHoje.reservas} formatar={(n) => String(Math.round(n))} icone={<CalendarCheck />} tom="primary" detalhe={calc.emAndamento ? "com check-in até hoje" : "no ano"} />
        <Cifra rotulo="Noites vendidas" valor={ateHoje.noites} formatar={(n) => String(Math.round(n))} icone={<Moon />} tom="info" detalhe={ateHoje.reservas > 0 ? `${(ateHoje.noites / ateHoje.reservas).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} por reserva` : undefined} />
        <Cifra rotulo="Diária média" valor={ateHoje.noites > 0 ? ateHoje.diarias / ateHoje.noites : 0} formatar={(n) => reais(n)} icone={<BedDouble />} tom="success" detalhe="antes das taxas" />
        {calc.ocupacao != null && (
          <Cifra rotulo="Ocupação" valor={calc.ocupacao} formatar={(n) => pct(n)} icone={<Percent />} tom="neutral" detalhe={calc.emAndamento ? "até hoje" : "no ano"} />
        )}
      </Revelar>

      <Cartao titulo="Líquido mês a mês" subtitulo="Toque num mês para ver as reservas dele.">
        <GraficoDoAno calc={calc} selecionado={mesAberto} onSelecionar={abrirPeloGrafico} />
      </Cartao>

      <Revelar className="grid gap-4 md:gap-5 lg:grid-cols-2">
        <Cartao titulo="Das diárias ao seu líquido" subtitulo={calc.previsto.reservas > 0 ? "Só o que já aconteceu." : undefined}>
          <Cascata
            linhas={[
              { rotulo: "Diárias", valor: ateHoje.diarias, inicio: 0, forte: true, cor: "hsl(var(--grafico-neutro))" },
              { rotulo: "Taxa do canal", valor: -ateHoje.taxaCanal, inicio: ateHoje.base, cor: "hsl(var(--grafico-2))" },
              { rotulo: comissoes ? `Comissão RIOS (${comissoes})` : "Comissão RIOS", valor: -ateHoje.comissao, inicio: ateHoje.liquido, cor: "hsl(var(--grafico-3))" },
              { rotulo: "Líquido do proprietário", valor: ateHoje.liquido, inicio: 0, forte: true, cor: "hsl(var(--grafico-1))" },
            ]}
            maximo={ateHoje.diarias}
          />
        </Cartao>
        <Cartao
          titulo="De onde vieram as reservas"
          subtitulo={
            calc.semCanal.reservas > 0
              ? `Diárias por canal. ${calc.semCanal.reservas} de ${total.reservas} reservas são de relatórios que não informavam o canal.`
              : "Diárias por canal, com o que já está reservado."
          }
        >
          {calc.canais.length > 0 ? <BarraDeCanais fatias={calc.canais} /> : <p className="text-sm text-muted-foreground">Os relatórios deste período não informavam o canal.</p>}
        </Cartao>
      </Revelar>

      <div ref={tabela}>
        <Cartao titulo={`${calc.ano}, mês a mês`} subtitulo="Cada reserva conta no mês do check-in, como nos relatórios mensais.">
          <TabelaDoAno calc={calc} variosImoveis={varios} aberto={mesAberto} onAbrir={(m) => setMesAberto((a) => (a === m ? null : m))} />
        </Cartao>
      </div>

      {varios && (
        <Cartao titulo="Por imóvel" subtitulo={calc.previsto.reservas > 0 ? "Líquido até hoje e o que ainda vai acontecer." : "Líquido no ano."}>
          <ul className="divide-y divide-border/60">
            {calc.porImovel.map(({ imovel, ateHoje: a, previsto: p }) => (
              <li key={imovel.id} className="flex items-center gap-3 py-2.5 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{imovel.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.reservas} {a.reservas === 1 ? "reserva" : "reservas"} · {a.noites} noites
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-semibold">{a.reservas > 0 && a.semComissao === a.reservas ? "Comissão a definir" : reais(a.liquido, 2)}</p>
                  {p.reservas > p.semComissao && <p className="text-xs text-muted-foreground">+ {reais(p.liquido, 2)} a acontecer</p>}
                </div>
              </li>
            ))}
          </ul>
        </Cartao>
      )}

      <Cartao titulo="Como ler este relatório">
        <ul className="list-disc space-y-1.5 pl-4 text-sm text-muted-foreground marker:text-border">
          {notasDoRelatorio(calc, imoveis).map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </Cartao>
    </>
  );
}

/* ------------------------------------------------------------------------ */

function Topo({ dados, calc, imoveis, gerando, onBaixar }: Props) {
  const valor = useContagem(calc.ateHoje.liquido);
  const unico = imoveis.length === 1 ? imoveis[0] : null;
  const [capa, setCapa] = useState(() => (unico ? capaGrande(unico.capa, 960) : null));
  const { total, fechado, realizado, previsto } = calc;
  const partes = [
    { id: "fechado", rotulo: "Meses fechados", valor: fechado.liquido, opacidade: 1 },
    { id: "realizado", rotulo: "Em aberto", valor: realizado.liquido, opacidade: 0.62 },
    { id: "previsto", rotulo: "A acontecer", valor: previsto.liquido, opacidade: 0.3 },
  ].filter((p) => p.valor > 0);

  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-secondary p-5 text-secondary-foreground shadow-lg md:p-7">
      {capa && (
        <img
          src={capa}
          alt=""
          aria-hidden="true"
          onError={() => setCapa((a) => (a !== unico?.capa ? (unico?.capa ?? null) : null))}
          className="absolute inset-y-0 right-0 -z-10 hidden h-full w-[52%] object-cover [mask-image:linear-gradient(to_right,transparent,black_70%)] lg:block"
        />
      )}
      <div className="lg:max-w-[58%]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-secondary-foreground/75">
          <span className="rounded-full bg-secondary-foreground/10 px-2.5 py-1 font-medium text-secondary-foreground">
            {calc.completo ? "Ano fechado" : calc.emAndamento ? "Ano em andamento" : "Ano encerrado, em fechamento"}
          </span>
          {calc.emAndamento && dados.coletado_em && (
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              Reservas atualizadas {formatDistanceToNow(new Date(dados.coletado_em), { addSuffix: true, locale: ptBR })}
            </span>
          )}
        </div>

        <p className="mt-5 text-sm text-secondary-foreground/80">
          {calc.emAndamento ? `Líquido do proprietário em ${calc.ano}, até ${dataCurta(dados.hoje).slice(0, 5)}` : `Líquido do proprietário em ${calc.ano}`}
        </p>
        <p className="mt-1 text-[34px] font-semibold leading-none tracking-tight tabular-nums md:text-5xl">{reais(valor, 2)}</p>
        {previsto.reservas > 0 && (
          <p className="mt-3 text-sm text-secondary-foreground/80">
            Com {previsto.reservas === 1 ? "a reserva já confirmada" : `as ${previsto.reservas} reservas já confirmadas`} até {ultimoDiaDoAno(calc.ano).slice(0, 5)}, o ano vai a{" "}
            <strong className="font-semibold text-secondary-foreground">{reais(total.liquido, 2)}</strong>.
          </p>
        )}

        {partes.length > 1 && (
          <div className="mt-5">
            <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
              {partes.map((p) => (
                <div key={p.id} className="min-w-[4px] bg-secondary-foreground" style={{ flexGrow: p.valor, flexBasis: 0, opacity: p.opacidade }} />
              ))}
            </div>
            <dl className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs">
              {partes.map((p) => (
                <div key={p.id} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-secondary-foreground" style={{ opacity: p.opacidade }} aria-hidden="true" />
                  <dt className="text-secondary-foreground/75">{p.rotulo}</dt>
                  <dd className="font-medium tabular-nums">{reais(p.valor)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button onClick={onBaixar} disabled={gerando}>
            {gerando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="mr-2 h-4 w-4" aria-hidden="true" />}
            PDF para o contador
          </Button>
          {calc.emAndamento && <span className="max-w-[16rem] text-xs text-secondary-foreground/75">Pode baixar agora e de novo depois: cada PDF sai com a data da posição.</span>}
        </div>
      </div>
    </section>
  );
}

/** Barras em cascata: o que entra, o que sai e o que fica. */
function Cascata({ linhas, maximo }: { linhas: { rotulo: string; valor: number; inicio: number; cor: string; forte?: boolean }[]; maximo: number }) {
  const m = Math.max(1, maximo);
  return (
    <ul className="space-y-3.5">
      {linhas.map((l) => (
        <li key={l.rotulo}>
          <p className="flex items-baseline justify-between gap-3 text-sm">
            <span className={l.forte ? "font-medium" : "text-muted-foreground"}>{l.rotulo}</span>
            <span className={`tabular-nums ${l.forte ? "font-semibold" : ""}`}>
              {l.valor < 0 ? `- ${reais(-l.valor, 2)}` : reais(l.valor, 2)}
            </span>
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div className="h-full rounded-full" style={{ marginLeft: `${(l.inicio / m) * 100}%`, width: `${(Math.abs(l.valor) / m) * 100}%`, background: l.cor }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
