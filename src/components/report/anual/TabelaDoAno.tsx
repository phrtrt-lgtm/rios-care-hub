import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { Etiqueta } from "@/components/painel/Etiqueta";
import type { Tom } from "@/components/painel/tons";
import { infoCanal, nomeDoMes, reais } from "@/lib/resultadosImovel";
import { dataCurta, ROTULO_SITUACAO, type AnoCalculado, type LinhaAnual, type MesAnual, type SituacaoMes, type Soma } from "@/lib/relatorioAnual";

const TOM_SITUACAO: Record<SituacaoMes, Tom> = { fechado: "success", aberto: "warning", previsto: "info", vazio: "neutral" };

/** Valor que sai (taxa, comissão): com o sinal, para a conta se ler da esquerda para a direita. */
const menos = (v: number) => (v > 0 ? `- ${reais(v, 2)}` : reais(0, 2));

interface Props {
  calc: AnoCalculado;
  variosImoveis: boolean;
  aberto: number | null;
  onAbrir: (mes0: number) => void;
}

/** Mês a mês, com a conta das diárias ao líquido. Cada mês abre a lista de reservas. */
export function TabelaDoAno({ calc, variosImoveis, aberto, onAbrir }: Props) {
  const meses = calc.meses;
  return (
    <>
      {/* computador */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th className="py-2 pr-3 text-left font-medium">Mês</th>
              <th className="px-3 py-2 text-right font-medium">Reservas</th>
              <th className="px-3 py-2 text-right font-medium">Noites</th>
              <th className="px-3 py-2 text-right font-medium">Diárias</th>
              <th className="px-3 py-2 text-right font-medium">Taxa do canal</th>
              <th className="px-3 py-2 text-right font-medium">Comissão RIOS</th>
              <th className="px-3 py-2 text-right font-medium">Líquido</th>
              <th className="py-2 pl-3 text-left font-medium">Situação</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {meses.map((m) => {
              const vazio = m.situacao === "vazio";
              const expandido = aberto === m.mes0 && !vazio;
              return (
                <Fragment key={m.mes0}>
                  <tr
                    id={`mes-${m.mes0 + 1}`}
                    className={cn("border-b border-border/60 transition-colors", vazio ? "text-muted-foreground" : "cursor-pointer hover:bg-muted/50", expandido && "bg-muted/40")}
                    onClick={vazio ? undefined : () => onAbrir(m.mes0)}
                  >
                    <td className="py-2.5 pr-3">
                      {vazio ? (
                        <span className="pl-6 first-letter:uppercase inline-block">{nomeDoMes(calc.ano, m.mes0, false)}</span>
                      ) : (
                        <button type="button" aria-expanded={expandido} className="flex items-center gap-2 font-medium">
                          <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", !expandido && "-rotate-90")} aria-hidden="true" />
                          <span className="inline-block first-letter:uppercase">{nomeDoMes(calc.ano, m.mes0, false)}</span>
                        </button>
                      )}
                    </td>
                    {vazio ? (
                      <td colSpan={6} />
                    ) : (
                      <ColunasDaSoma soma={m.total} />
                    )}
                    <td className="py-2.5 pl-3">
                      <Etiqueta tom={TOM_SITUACAO[m.situacao]}>{ROTULO_SITUACAO[m.situacao]}</Etiqueta>
                    </td>
                  </tr>
                  {expandido && (
                    <tr className="border-b border-border/60 bg-muted/20">
                      <td colSpan={8} className="px-2 py-3 lg:px-6">
                        <ReservasDoMes mes={m} variosImoveis={variosImoveis} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
          <tfoot className="tabular-nums">
            <tr className="border-t-2 border-border font-semibold">
              <td className="py-3 pr-3">{calc.emAndamento ? "Realizado até hoje" : "Total do ano"}</td>
              <ColunasDaSoma soma={calc.ateHoje} />
              <td />
            </tr>
            {calc.previsto.reservas > 0 && (
              <>
                <tr className="text-muted-foreground">
                  <td className="py-2 pr-3">A acontecer</td>
                  <ColunasDaSoma soma={calc.previsto} />
                  <td />
                </tr>
                <tr className="border-t border-border/60 font-semibold">
                  <td className="py-3 pr-3">Ano com o já reservado</td>
                  <ColunasDaSoma soma={calc.total} />
                  <td />
                </tr>
              </>
            )}
          </tfoot>
        </table>
      </div>

      {/* celular */}
      <ul className="divide-y divide-border/60 md:hidden">
        {meses.map((m) => {
          const vazio = m.situacao === "vazio";
          const expandido = aberto === m.mes0 && !vazio;
          return (
            <li key={m.mes0} id={`mes-m-${m.mes0 + 1}`}>
              <button
                type="button"
                disabled={vazio}
                aria-expanded={vazio ? undefined : expandido}
                onClick={() => onAbrir(m.mes0)}
                className="flex w-full items-center gap-2 py-3 text-left disabled:text-muted-foreground"
              >
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", !expandido && "-rotate-90", vazio && "invisible")} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium first-letter:uppercase">{nomeDoMes(calc.ano, m.mes0, false)}</span>
                  <span className="block text-xs text-muted-foreground">
                    {vazio ? "Sem reservas" : `${m.total.reservas} ${m.total.reservas === 1 ? "reserva" : "reservas"} · ${m.total.noites} noites`}
                  </span>
                </span>
                {!vazio && (
                  <span className="flex flex-col items-end gap-1">
                    <span className="text-sm font-semibold tabular-nums">{reais(m.total.liquido, 2)}</span>
                    {m.situacao !== "fechado" && <Etiqueta tom={TOM_SITUACAO[m.situacao]}>{ROTULO_SITUACAO[m.situacao]}</Etiqueta>}
                  </span>
                )}
              </button>
              {expandido && (
                <div className="pb-4">
                  <ContaDaSoma soma={m.total} />
                  <ReservasDoMes mes={m} variosImoveis={variosImoveis} />
                </div>
              )}
            </li>
          );
        })}
        <li className="space-y-1.5 pt-3 text-sm tabular-nums">
          <LinhaTotal rotulo={calc.emAndamento ? "Realizado até hoje" : "Total do ano"} valor={calc.ateHoje.liquido} forte />
          {calc.previsto.reservas > 0 && (
            <>
              <LinhaTotal rotulo="A acontecer" valor={calc.previsto.liquido} />
              <LinhaTotal rotulo="Ano com o já reservado" valor={calc.total.liquido} forte />
            </>
          )}
        </li>
      </ul>
    </>
  );
}

function LinhaTotal({ rotulo, valor, forte }: { rotulo: string; valor: number; forte?: boolean }) {
  return (
    <p className={cn("flex items-baseline justify-between gap-3", forte ? "font-semibold" : "text-muted-foreground")}>
      <span>{rotulo}</span>
      <span>{reais(valor, 2)}</span>
    </p>
  );
}

function ColunasDaSoma({ soma }: { soma: Soma }) {
  return (
    <>
      <td className="px-3 py-2.5 text-right">{soma.reservas}</td>
      <td className="px-3 py-2.5 text-right">{soma.noites}</td>
      <td className="whitespace-nowrap px-3 py-2.5 text-right">{reais(soma.diarias, 2)}</td>
      <td className="whitespace-nowrap px-3 py-2.5 text-right">{menos(soma.taxaCanal)}</td>
      <td className="whitespace-nowrap px-3 py-2.5 text-right">{menos(soma.comissao)}</td>
      <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold">{reais(soma.liquido, 2)}</td>
    </>
  );
}

/** A conta do mês em linhas, no celular (onde as colunas não cabem). */
function ContaDaSoma({ soma }: { soma: Soma }) {
  const linhas = [
    ["Diárias", reais(soma.diarias, 2)],
    ["Taxa do canal", menos(soma.taxaCanal)],
    ["Comissão RIOS", menos(soma.comissao)],
  ];
  return (
    <dl className="mb-3 space-y-1 rounded-lg bg-muted/50 p-3 text-xs tabular-nums">
      {linhas.map(([rotulo, valor]) => (
        <div key={rotulo} className="flex justify-between gap-3">
          <dt className="text-muted-foreground">{rotulo}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-3 border-t border-border/60 pt-1 font-semibold">
        <dt>Líquido</dt>
        <dd>{reais(soma.liquido, 2)}</dd>
      </div>
    </dl>
  );
}

function ReservasDoMes({ mes, variosImoveis }: { mes: MesAnual; variosImoveis: boolean }) {
  return (
    <div className="space-y-3">
      <ul className="divide-y divide-border/50">
        {mes.linhas.map((l, i) => (
          <LinhaReserva key={`${l.imovelId}-${l.check_in}-${i}`} linha={l} comImovel={variosImoveis} />
        ))}
      </ul>
      {mes.relatorios.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {mes.relatorios.map((r) => (
            <Link key={r.id} to={`/relatorio-financeiro/${r.id}`} className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              {variosImoveis ? `Relatório do mês · ${r.imovel}` : "Abrir o relatório do mês"}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function LinhaReserva({ linha: l, comImovel }: { linha: LinhaAnual; comImovel: boolean }) {
  const canal = infoCanal(l.canal);
  const detalhes = [
    comImovel ? l.imovel : null,
    `${l.noites} ${l.noites === 1 ? "noite" : "noites"}`,
    l.canal ? canal.rotulo : null,
    l.codigo,
  ].filter(Boolean);
  return (
    <li className="flex items-center gap-3 py-2 text-sm">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: canal.cor }} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="tabular-nums">
          {dataCurta(l.check_in).slice(0, 5)} a {dataCurta(l.check_out).slice(0, 5)}
          {l.situacao === "previsto" && <span className="ml-2 text-xs text-info">a acontecer</span>}
        </p>
        <p className="truncate text-xs text-muted-foreground">{detalhes.join(" · ")}</p>
      </div>
      <div className="text-right tabular-nums">
        <p className="font-medium">{l.liquido_cents == null ? "A definir" : reais(l.liquido_cents, 2)}</p>
        <p className="text-xs text-muted-foreground">de {reais(l.diarias_cents, 2)}</p>
      </div>
    </li>
  );
}
