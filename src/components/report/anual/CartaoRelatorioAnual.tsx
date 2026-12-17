import { useMemo } from "react";
import { Link } from "react-router-dom";
import { CalendarRange, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { calcularAno, imoveisDoTitular, useRelatorioAnual } from "@/lib/relatorioAnual";
import { reais } from "@/lib/resultadosImovel";

interface Props {
  /** Imóvel de onde a pessoa veio; sem ele, o relatório abre com todos */
  imovelId?: string;
  /** Equipe: de quem é o relatório */
  titularId?: string;
  className?: string;
}

/**
 * Entrada do relatório anual, no topo dos relatórios financeiros. Mostra o ano
 * em andamento; os anos anteriores ficam como atalhos ao lado do texto.
 */
export function CartaoRelatorioAnual({ imovelId, titularId, className }: Props) {
  const { data } = useRelatorioAnual({ imovelId, titularId });

  const liquido = useMemo(() => {
    if (!data) return null;
    const imoveis = imovelId ? data.imoveis.filter((i) => i.id === imovelId) : imoveisDoTitular(data);
    const calc = calcularAno(data, imoveis);
    return calc.ateHoje.reservas > 0 ? calc.ateHoje.liquido : null;
  }, [data, imovelId]);

  const para = (ano?: number) => {
    const busca = new URLSearchParams();
    if (titularId) busca.set("proprietario", titularId);
    if (imovelId) busca.set("imovel", imovelId);
    if (ano) busca.set("ano", String(ano));
    const texto = busca.toString();
    return `/relatorio-anual${texto ? `?${texto}` : ""}`;
  };

  const ano = data?.ano ?? new Date().getFullYear();
  const anteriores = (data?.anos ?? []).filter((a) => a < ano);

  return (
    <section className={cn("overflow-hidden rounded-xl bg-secondary text-secondary-foreground shadow-sm", className)}>
      <Link to={para()} className="flex items-center gap-3 p-4 transition-colors hover:bg-secondary-foreground/5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary-foreground/10" aria-hidden="true">
          <CalendarRange className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Relatório anual {ano}</span>
          <span className="block text-xs text-secondary-foreground/75">Atualizado a cada reserva, com PDF para o contador</span>
        </span>
        {liquido != null && <span className="shrink-0 text-sm font-semibold tabular-nums">{reais(liquido)}</span>}
        <ChevronRight className="h-4 w-4 shrink-0 text-secondary-foreground/60" aria-hidden="true" />
      </Link>
      {anteriores.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-secondary-foreground/15 px-4 py-2.5 text-xs">
          <span className="text-secondary-foreground/75">Anos anteriores</span>
          {anteriores.map((a) => (
            <Link key={a} to={para(a)} className="font-semibold underline-offset-2 hover:underline">
              {a}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
