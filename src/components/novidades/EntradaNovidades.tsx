import { useNavigate } from "react-router-dom";
import { ChevronRight, Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNovidadesNaoLidas } from "@/hooks/useNovidadesNaoLidas";

/**
 * Entrada das Novidades no topo do painel: uma pílula ao lado da saudação, e
 * não um bloco novo. Com publicação que a pessoa ainda não viu, mostra o
 * título da mais recente e quantas são.
 */
export function EntradaNovidades({ className }: { className?: string }) {
  const navigate = useNavigate();
  const { data } = useNovidadesNaoLidas();
  const novas = data?.total ?? 0;
  const texto = novas === 0 ? "Novidades da RIOS" : novas === 1 ? (data?.ultimaTitulo ?? "Uma novidade da RIOS") : `${novas} novidades da RIOS`;

  return (
    <button
      type="button"
      onClick={() => navigate("/novidades")}
      aria-label={novas > 0 ? `Novidades da RIOS: ${novas} ${novas === 1 ? "nova" : "novas"}` : "Novidades da RIOS"}
      className={cn(
        "group inline-flex h-10 max-w-full items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-2 text-sm font-medium shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        novas > 0 ? "border-primary/40 text-foreground" : "border-border/70 text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-primary-foreground" aria-hidden="true">
        <Newspaper className="h-4 w-4" />
        {novas > 0 && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-primary motion-safe:animate-pulse" />}
      </span>
      <span className="min-w-0 truncate">{texto}</span>
      {novas > 0 && (
        <span className="shrink-0 rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold leading-none text-primary-foreground">{novas === 1 ? "Nova" : novas}</span>
      )}
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
    </button>
  );
}
