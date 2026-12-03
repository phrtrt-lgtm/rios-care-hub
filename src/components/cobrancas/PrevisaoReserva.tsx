import { CalendarClock } from "lucide-react";
import { Etiqueta } from "@/components/painel/Etiqueta";
import { cn } from "@/lib/utils";
import { formatarBRL, formatarData } from "@/lib/cobrancaMeta";
import { infoCanal } from "@/lib/resultadosImovel";
import { quandoChega, type PlanoColeta } from "@/lib/previsaoDebito";

/** Selo de quanto as reservas à frente cobrem da dívida. */
export function SeloCobertura({ plano }: { plano: PlanoColeta }) {
  if (!plano.proxima) {
    return <Etiqueta tom="destructive" title="Nenhuma reserva aceita à frente nos imóveis deste proprietário">Sem reserva à frente</Etiqueta>;
  }
  if (plano.quitaEm && plano.usadas.length === 1) {
    return <Etiqueta tom="success" title="A parte do proprietário na próxima reserva cobre a dívida">Quita na próxima</Etiqueta>;
  }
  if (plano.quitaEm) {
    return (
      <Etiqueta tom="warning" title={`São precisas ${plano.usadas.length} reservas para cobrir a dívida`}>
        Quita em {plano.usadas.length} reservas · {formatarData(plano.quitaEm, "dd/MM")}
      </Etiqueta>
    );
  }
  return (
    <Etiqueta tom="destructive" title="Somando todas as reservas à frente, ainda falta este valor">
      Faltam {formatarBRL(plano.descobertoCents)}
    </Etiqueta>
  );
}

/**
 * Próxima estadia do proprietário e quanto dela é dele, para o débito em
 * reserva. `cartao` vai no cartão da aba Débito; `celula`, na tabela de
 * cobranças em aberto; `linha`, no celular.
 */
export function PrevisaoReserva({
  plano,
  carregando,
  variante = "cartao",
  className,
}: {
  plano: PlanoColeta | undefined;
  carregando?: boolean;
  variante?: "cartao" | "celula" | "linha";
  className?: string;
}) {
  if (carregando || !plano) {
    return <span className={cn("text-xs text-muted-foreground", className)}>{carregando ? "Buscando reservas…" : "—"}</span>;
  }
  const r = plano.proxima;

  if (variante === "celula") {
    if (!r) return <span className={cn("text-xs text-muted-foreground", className)}>Sem reserva à frente</span>;
    return (
      <div className={cn("flex flex-col leading-tight", className)} title={`${r.imovel} · ${infoCanal(r.canal).rotulo} · ${r.noites} noite(s)`}>
        <span className="text-xs tabular-nums">
          {formatarData(r.checkIn, "dd/MM")} <span className="text-muted-foreground">· {quandoChega(r.checkIn)}</span>
        </span>
        <span className="text-[11px] tabular-nums text-muted-foreground">
          {r.parteProprietarioCents != null ? `≈ ${formatarBRL(r.parteProprietarioCents)} do prop.` : "comissão não cadastrada"}
        </span>
      </div>
    );
  }

  if (variante === "linha") {
    return (
      <div className={cn("space-y-1 text-xs text-muted-foreground", className)}>
        {r && (
          <p>
            <CalendarClock className="mr-1 inline h-3.5 w-3.5 -translate-y-px align-middle" aria-hidden="true" />
            Próxima reserva {formatarData(r.checkIn, "dd/MM")} ({quandoChega(r.checkIn)})
            {r.parteProprietarioCents != null && <> · ≈ <span className="font-medium tabular-nums text-foreground">{formatarBRL(r.parteProprietarioCents)}</span> do proprietário</>}
          </p>
        )}
        <SeloCobertura plano={plano} />
      </div>
    );
  }

  // cartao
  return (
    <div className={cn("rounded-lg border border-border/70 bg-card/60 p-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
          Próxima reserva
        </p>
        <SeloCobertura plano={plano} />
      </div>
      {r ? (
        <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium">
              {formatarData(r.checkIn, "dd/MM")} a {formatarData(r.checkOut, "dd/MM")}
              <span className="font-normal text-muted-foreground"> · {quandoChega(r.checkIn)}</span>
            </p>
            <p className="text-xs text-muted-foreground break-words">
              {r.imovel} · {infoCanal(r.canal).rotulo} · {r.noites} {r.noites === 1 ? "noite" : "noites"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold tabular-nums">
              {r.parteProprietarioCents != null ? `≈ ${formatarBRL(r.parteProprietarioCents)}` : "—"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {r.parteProprietarioCents != null ? `parte do proprietário (${r.comissaoPct}% RIOS)` : "comissão não cadastrada"}
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">Nenhuma reserva aceita à frente nos imóveis do proprietário.</p>
      )}
      {plano.reservas.length > 1 && (
        <p className="mt-2 border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
          {plano.reservas.length} reservas à frente
          {plano.cobertoCents > 0 && <> · cobrem <span className="tabular-nums">{formatarBRL(plano.cobertoCents)}</span> da dívida</>}
        </p>
      )}
    </div>
  );
}
