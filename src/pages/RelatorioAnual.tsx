import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, CalendarRange, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { AbaPilula, BarraFiltros, CabecalhoPagina, PaginaInterna } from "@/components/painel/PaginaInterna";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RelatorioDoAno } from "@/components/report/anual/RelatorioDoAno";
import { calcularAno, imoveisDoTitular, useRelatorioAnual } from "@/lib/relatorioAnual";

const TODOS = "todos";

/**
 * Relatório anual: o ano do proprietário mês a mês, com PDF para o contador.
 *
 * O ano em andamento se atualiza sozinho (relatórios mensais publicados + as
 * reservas da Hostex); os anos encerrados continuam abertos para consulta.
 * A equipe abre o de qualquer titular com `?proprietario=` ou `?imovel=`.
 */
export default function RelatorioAnual() {
  const [busca, setBusca] = useSearchParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const equipe = profile?.role === "admin" || profile?.role === "agent" || profile?.role === "maintenance";
  const [gerando, setGerando] = useState(false);

  const imovelId = busca.get("imovel") ?? undefined;
  const titularId = busca.get("proprietario") ?? undefined;
  const ano = Number(busca.get("ano")) || undefined;
  const faltaTitular = equipe && !titularId && !imovelId;

  // A equipe precisa do titular ou do imóvel; o proprietário recebe os dele de uma vez,
  // então trocar de imóvel não volta ao banco.
  const { data: dados, isLoading, error } = useRelatorioAnual(
    equipe ? { ano, titularId, imovelId: titularId ? undefined : imovelId } : { ano },
    !!profile && !faltaTitular,
  );

  const trocar = (chave: "ano" | "imovel", valor: string) => {
    const nova = new URLSearchParams(busca);
    nova.set(chave, valor);
    setBusca(nova, { replace: true });
  };

  const opcoes = useMemo(() => {
    if (!dados) return [];
    const doTitular = imoveisDoTitular(dados);
    return [...doTitular, ...dados.imoveis.filter((i) => !i.proprio)];
  }, [dados]);
  const doTitular = useMemo(() => (dados ? imoveisDoTitular(dados) : []), [dados]);

  // Aberta a partir de um imóvel, a página guarda aqui a escolha de ver todos (o imóvel segue na URL: é ele que diz à equipe de quem é o relatório).
  const [verTodos, setVerTodos] = useState(false);
  const escolhido = verTodos ? undefined : opcoes.find((i) => i.id === imovelId);
  const imoveis = useMemo(
    () => (escolhido ? [escolhido] : doTitular.length > 0 ? doTitular : opcoes.slice(0, 1)),
    [escolhido, doTitular, opcoes],
  );
  const calc = useMemo(() => (dados ? calcularAno(dados, imoveis) : null), [dados, imoveis]);
  const temTodos = doTitular.length > 1;

  const baixar = async () => {
    if (!dados || !calc) return;
    setGerando(true);
    try {
      const { baixarPdfAnual } = await import("@/lib/relatorioAnualPdf");
      await baixarPdfAnual(dados, calc, imoveis);
      toast.success("PDF gerado");
    } catch (e) {
      console.error("Erro ao gerar o PDF anual:", e);
      toast.error("Não foi possível gerar o PDF", { description: "Tente de novo em instantes." });
    } finally {
      setGerando(false);
    }
  };

  const temReservas = !!calc && calc.total.reservas > 0;
  const voltarPara = equipe ? (titularId ? `/admin/relatorios-financeiros/${titularId}` : "/admin/relatorios-financeiros") : imovelId ? `/relatorios-propriedade/${imovelId}` : "/minha-caixa";

  const cabecalho = (
    <CabecalhoPagina
      titulo="Relatório anual"
      subtitulo={escolhido ? escolhido.nome : dados?.titular}
      icone={<CalendarRange />}
      voltarPara={voltarPara}
      acoes={
        <Button size="sm" onClick={baixar} disabled={!temReservas || gerando} aria-label="Baixar PDF do relatório anual">
          {gerando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
          <span className="ml-1.5">Baixar PDF</span>
        </Button>
      }
      abaixo={
        dados ? (
          <BarraFiltros role="group" aria-label="Ano e imóvel">
            {dados.anos.map((a) => (
              <AbaPilula key={a} ativa={a === dados.ano} onClick={() => trocar("ano", String(a))}>
                {a}
              </AbaPilula>
            ))}
            {(opcoes.length > 1) && (
              <Select
                value={escolhido?.id ?? (temTodos ? TODOS : imoveis[0]?.id)}
                onValueChange={(v) => {
                  setVerTodos(v === TODOS);
                  if (v !== TODOS) trocar("imovel", v);
                }}
              >
                <SelectTrigger className="ml-auto h-8 w-[180px] shrink-0 text-xs sm:w-[220px]" aria-label="Escolher o imóvel">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {temTodos && <SelectItem value={TODOS}>Todos os imóveis</SelectItem>}
                  {opcoes.map((i) => (
                    <SelectItem key={i.id} value={i.id}>
                      {i.nome}
                      {!i.proprio && " (compartilhado)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </BarraFiltros>
        ) : undefined
      }
    />
  );

  let conteudo: React.ReactNode;
  if (faltaTitular) {
    conteudo = (
      <EmptyState
        ilustracao="busca"
        title="Escolha um proprietário"
        description="O relatório anual abre a partir dos relatórios financeiros de cada proprietário."
        action={<Button onClick={() => navigate("/admin/relatorios-financeiros", { replace: true })}>Ver proprietários</Button>}
      />
    );
  } else if (!profile || isLoading) {
    conteudo = (
      <div className="space-y-4" aria-busy="true" aria-label="Carregando relatório anual">
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  } else if (error || !dados || !calc) {
    conteudo = <EmptyState ilustracao="busca" title="Não foi possível carregar o relatório" description="Tente de novo em instantes." />;
  } else if (!temReservas) {
    conteudo = (
      <EmptyState
        ilustracao="busca"
        title={`Ainda não há reservas em ${dados.ano}`}
        description="Assim que entrar a primeira reserva do ano, ela aparece aqui."
      />
    );
  } else {
    conteudo = <RelatorioDoAno key={`${dados.ano}-${escolhido?.id ?? TODOS}`} dados={dados} calc={calc} imoveis={imoveis} gerando={gerando} onBaixar={baixar} />;
  }

  return (
    <PaginaInterna cabecalho={cabecalho} comNavInferior>
      {dados?.visao_equipe && imoveis.some((i) => i.conferir.length > 0) && (
        <AvisoConferir imoveis={imoveis} />
      )}
      {conteudo}
    </PaginaInterna>
  );
}

/** Só para a equipe: diferenças entre o relatório publicado e a Hostex. */
function AvisoConferir({ imoveis }: { imoveis: ReturnType<typeof imoveisDoTitular> }) {
  const itens = imoveis.flatMap((i) => i.conferir.map((c) => ({ ...c, imovel: i.nome })));
  return (
    <section role="note" className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-3.5 text-sm">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        <p className="font-medium">Conferir antes de enviar ao proprietário (só a equipe vê)</p>
        <ul className="space-y-1 text-xs text-muted-foreground">
          {itens.map((c) => (
            <li key={`${c.codigo}-${c.check_in}`}>
              <span className="font-medium text-foreground">
                {c.imovel}, {c.check_in.slice(8, 10)}/{c.check_in.slice(5, 7)}
                {c.codigo ? ` (${c.codigo})` : ""}:
              </span>{" "}
              {c.tipo === "no_relatorio_sem_confirmacao"
                ? "está no relatório mensal, mas na Hostex aparece como não confirmada. O valor está somado aqui."
                : "está confirmada na Hostex, mas não entrou no relatório mensal. O valor não está somado aqui."}
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">Para corrigir, gere de novo o relatório do mês: o anual acompanha.</p>
      </div>
    </section>
  );
}
