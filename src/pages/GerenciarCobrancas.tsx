import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, Search, Trash2, Calculator, CreditCard, Building2, BarChart3, Plus, Receipt } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { EditChargeDialog } from "@/components/EditChargeDialog";
import { DebitoReservaCalculator } from "@/components/DebitoReservaCalculator";
import { ReserveDebitsTable } from "@/components/ReserveDebitsTable";
import { OpenChargesTable } from "@/components/OpenChargesTable";
import { ReserveRetentionsHistory } from "@/components/ReserveRetentionsHistory";
import { RecurringChargesPanel } from "@/components/RecurringChargesPanel";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";
import { AbaPilula, BarraFiltros, CabecalhoPagina, PaginaInterna } from "@/components/painel/PaginaInterna";
import { CaixaOperacao, MiniaturaImovel, SeloContagem } from "@/components/painel/CaixaOperacao";
import { formatarBRL, valorDevido } from "@/lib/cobrancaMeta";
import { agruparCobrancasProprietario } from "@/lib/agruparCobrancasProprietario";
import { aplicarSaldoCredor } from "@/lib/saldoCredor";
import { coletaAte, planoDeColeta, useProximasReservasPorProprietario } from "@/lib/previsaoDebito";
import { PrevisaoReserva } from "@/components/cobrancas/PrevisaoReserva";

interface Charge {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  amount_cents: number;
  management_contribution_cents: number;
  credit_applied_cents?: number | null;
  currency: string;
  due_date: string | null;
  status: string;
  payment_link_url: string | null;
  created_at: string;
  owner_id: string;
  property_id: string | null;
  owner: {
    name: string;
    email: string;
  };
  property?: {
    id: string;
    name: string;
    cover_photo_url: string | null;
  };
}

interface PropertyGroup {
  id: string;
  name: string;
  cover_photo_url: string | null;
  ownerName: string;
  charges: Charge[];
  /** Em aberto e no prazo. */
  openCount: number;
  /** Vencidas: passou do dia do vencimento e não foi paga (`estaVencida` + `estaPaga`). */
  overdueCount: number;
  totalDueCents: number; // Total a receber (já com aporte e crédito deduzidos)
}

type Aba = "abertas" | "debito" | "recorrentes";

const GerenciarCobrancas = () => {
  useScrollRestoration();
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [charges, setCharges] = useState<Charge[]>([]);
  const [propertyGroups, setPropertyGroups] = useState<PropertyGroup[]>([]);
  const [ownerCredits, setOwnerCredits] = useState<{ owner_id: string; owner_name: string; total_cents: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [editingCharge, setEditingCharge] = useState<Charge | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedCharges, setSelectedCharges] = useState<Set<string>>(new Set());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState<Aba>("abertas");
  const [debitoCharges, setDebitoCharges] = useState<Charge[]>([]);
  const [debitoPropertyGroups, setDebitoPropertyGroups] = useState<PropertyGroup[]>([]);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [selectedPropertyForCalc, setSelectedPropertyForCalc] = useState<PropertyGroup | null>(null);
  const [selectedChargeIdsForCalc, setSelectedChargeIdsForCalc] = useState<string[]>([]);
  const queryClient = useQueryClient();
  const [abaterDe, setAbaterDe] = useState<{ owner_id: string; owner_name: string; total_cents: number } | null>(null);
  const [abatendo, setAbatendo] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !['admin', 'agent', 'maintenance'].includes(profile?.role || '')) {
      navigate("/");
      return;
    }
    fetchCharges();
    fetchDebitoCharges();
    fetchOwnerCredits();
  }, [user, profile, authLoading, navigate]);

  const fetchOwnerCredits = async () => {
    const { data } = await supabase
      .from('owner_credits')
      .select('owner_id, remaining_amount_cents, owner:profiles!owner_credits_owner_id_fkey(name)')
      .eq('status', 'open')
      .gt('remaining_amount_cents', 0);
    const grouped: Record<string, { owner_id: string; owner_name: string; total_cents: number }> = {};
    (data ?? []).forEach((c: any) => {
      if (!grouped[c.owner_id]) {
        grouped[c.owner_id] = { owner_id: c.owner_id, owner_name: c.owner?.name || 'Proprietário', total_cents: 0 };
      }
      grouped[c.owner_id].total_cents += c.remaining_amount_cents || 0;
    });
    setOwnerCredits(Object.values(grouped).sort((a, b) => b.total_cents - a.total_cents));
  };

  useEffect(() => {
    groupChargesByProperty();
  }, [charges, searchTerm]);

  useEffect(() => {
    groupDebitoChargesByProperty();
  }, [debitoCharges]);

  const fetchCharges = async () => {
    try {
      setLoading(true);

      const { data: chargesData, error } = await supabase
        .from('charges')
        .select('*')
        .not('status', 'in', '(draft,paid,pago_no_vencimento,cancelled,pago_antecipado,pago_com_atraso,debited)')
        .is('archived_at', null)
        .or('cost_responsible.is.null,cost_responsible.neq.guest')
        .order('due_date', { ascending: true });

      if (error) throw error;

      const enrichedCharges = await Promise.all(
        (chargesData || []).map(async (charge) => {
          const [ownerResult, propertyResult] = await Promise.all([
            supabase
              .from('profiles')
              .select('name, email')
              .eq('id', charge.owner_id)
              .single(),
            charge.property_id
              ? supabase.from('properties').select('id, name, cover_photo_url').eq('id', charge.property_id).single()
              : Promise.resolve({ data: null })
          ]);

          return {
            ...charge,
            owner: ownerResult.data || { name: 'N/A', email: 'N/A' },
            property: propertyResult.data || undefined
          };
        })
      );

      setCharges(enrichedCharges);
    } catch (error) {
      console.error('Erro ao carregar cobranças:', error);
      toast({
        title: "Erro ao carregar cobranças",
        description: "Não foi possível carregar as cobranças.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDebitoCharges = async () => {
    try {
      const { data: chargesData, error } = await supabase
        .from('charges')
        .select('*')
        // Todas as cobranças em aberto do imóvel entram no débito, não só as vencidas.
        .in('status', ['overdue', 'sent', 'pendente', 'under_review', 'debit_notice_sent'])
        .is('archived_at', null)
        .is('paid_at', null)
        .or('cost_responsible.is.null,cost_responsible.neq.guest')
        .order('due_date', { ascending: true });

      if (error) throw error;

      const enrichedCharges = await Promise.all(
        (chargesData || []).map(async (charge) => {
          const [ownerResult, propertyResult] = await Promise.all([
            supabase
              .from('profiles')
              .select('name, email')
              .eq('id', charge.owner_id)
              .single(),
            charge.property_id
              ? supabase.from('properties').select('id, name, cover_photo_url').eq('id', charge.property_id).single()
              : Promise.resolve({ data: null })
          ]);

          return {
            ...charge,
            owner: ownerResult.data || { name: 'N/A', email: 'N/A' },
            property: propertyResult.data || undefined
          };
        })
      );

      setDebitoCharges(enrichedCharges);
    } catch (error) {
      console.error('Erro ao carregar cobranças para débito:', error);
    }
  };

  const groupDebitoChargesByProperty = () => {
    const groups = agruparCobrancasProprietario(debitoCharges);
    setDebitoPropertyGroups(groups.sort((a, b) => b.totalDueCents - a.totalDueCents));
  };

  const openCalculator = (group: PropertyGroup) => {
    setSelectedPropertyForCalc(group);
    setSelectedChargeIdsForCalc(group.charges.map(c => c.id));
    setCalculatorOpen(true);
  };

  const handleDebitConfirmed = () => {
    fetchCharges();
    fetchDebitoCharges();
    fetchOwnerCredits();
    setCalculatorOpen(false);
    setSelectedPropertyForCalc(null);
    setSelectedChargeIdsForCalc([]);
  };

  const groupChargesByProperty = () => {
    const groups = agruparCobrancasProprietario(charges.filter(c => c.status !== 'aguardando_reserva'));
    const search = searchTerm.trim().toLocaleLowerCase('pt-BR');
    const visible = groups.filter(g => !search ||
      [g.ownerName, g.name, ...g.charges.map(c => c.title)].some(v => v.toLocaleLowerCase('pt-BR').includes(search)));
    setPropertyGroups(visible.sort((a, b) => b.overdueCount - a.overdueCount || b.openCount - a.openCount));
  };

  /** Equipe usa o saldo credor do proprietário em todas as cobranças em aberto dele. */
  const abaterSaldo = async () => {
    if (!abaterDe) return;
    setAbatendo(true);
    try {
      const r = await aplicarSaldoCredor({ proprietarioId: abaterDe.owner_id });
      toast({
        title: r.aplicado_cents > 0 ? "Saldo credor abatido" : "Nada para abater",
        description: r.aplicado_cents > 0
          ? `${formatarBRL(r.aplicado_cents)} em ${r.cobrancas.length} cobrança(s)${r.quitadas > 0 ? `, ${r.quitadas} quitada(s)` : ""}. ${r.saldo_restante_cents > 0 ? `Restam ${formatarBRL(r.saldo_restante_cents)} de saldo.` : "O saldo acabou."} O proprietário foi avisado no portal.`
          : `${abaterDe.owner_name} não tem cobrança em aberto com valor a pagar.`,
      });
      setAbaterDe(null);
      fetchCharges();
      fetchDebitoCharges();
      fetchOwnerCredits();
      queryClient.invalidateQueries({ queryKey: ["reserve-debits-list"] });
      queryClient.invalidateQueries({ queryKey: ["reserve-retentions-by-owner"] });
      queryClient.invalidateQueries({ queryKey: ["reserve-retentions"] });
    } catch (e) {
      toast({
        title: "Não foi possível abater o saldo",
        description: e instanceof Error ? e.message : "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setAbatendo(false);
    }
  };

  const handleEdit = (charge: Charge) => {
    setEditingCharge(charge);
    setEditDialogOpen(true);
  };

  const toggleChargeSelection = (chargeId: string) => {
    const newSelected = new Set(selectedCharges);
    if (newSelected.has(chargeId)) {
      newSelected.delete(chargeId);
    } else {
      newSelected.add(chargeId);
    }
    setSelectedCharges(newSelected);
  };

  /** Só o que está na tela: busca aplicada e sem as que aguardam reserva. */
  const cobrancasVisiveis = useMemo(() => propertyGroups.flatMap((g) => g.charges), [propertyGroups]);
  const todasVisiveisSelecionadas =
    cobrancasVisiveis.length > 0 && cobrancasVisiveis.every((c) => selectedCharges.has(c.id));

  const toggleSelectAll = () => {
    setSelectedCharges(todasVisiveisSelecionadas ? new Set() : new Set(cobrancasVisiveis.map((c) => c.id)));
  };

  const handleDeleteSelected = async () => {
    if (selectedCharges.size === 0) return;

    try {
      setDeleting(true);

      const { error } = await supabase
        .from('charges')
        .update({ archived_at: new Date().toISOString(), status: 'arquivado' })
        .in('id', Array.from(selectedCharges));

      if (error) throw error;

      toast({
        title: "Cobranças movidas para a lixeira",
        description: `${selectedCharges.size} cobrança(s) movida(s) para a lixeira.`,
      });

      setSelectedCharges(new Set());
      setDeleteDialogOpen(false);
      fetchCharges();
      fetchDebitoCharges();
    } catch (error) {
      console.error('Erro ao arquivar cobranças:', error);
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível mover as cobranças para a lixeira.",
        variant: "destructive"
      });
    } finally {
      setDeleting(false);
    }
  };

  // Contagem da aba "Em aberto": sem as que aguardam débito em reserva.
  const cobrancasEmAberto = useMemo(() => charges.filter((c) => c.status !== 'aguardando_reserva'), [charges]);
  const totalAReceber = useMemo(() => cobrancasEmAberto.reduce((s, c) => s + valorDevido(c), 0), [cobrancasEmAberto]);
  const totalADebitar = debitoPropertyGroups.reduce((acc, g) => acc + g.totalDueCents, 0);

  // Próximas estadias de cada proprietário (cache da Hostex) e quanto delas cobre a dívida.
  const { data: reservasPorDono, isLoading: carregandoReservas } = useProximasReservasPorProprietario(!loading);
  const montarPlanos = (grupos: PropertyGroup[]) => {
    const m = new Map<string, ReturnType<typeof planoDeColeta>>();
    if (reservasPorDono) for (const g of grupos) m.set(g.id, planoDeColeta(g.totalDueCents, reservasPorDono.get(g.id)));
    return m;
  };
  // Cada aba tem o seu total por proprietário, então cada uma tem o seu plano.
  const planos = useMemo(() => montarPlanos(debitoPropertyGroups), [reservasPorDono, debitoPropertyGroups]); // eslint-disable-line react-hooks/exhaustive-deps
  const planosEmAberto = useMemo(() => montarPlanos(propertyGroups), [reservasPorDono, propertyGroups]); // eslint-disable-line react-hooks/exhaustive-deps
  const previsaoColeta = useMemo(() => {
    if (!reservasPorDono) return null;
    let em30 = 0, em90 = 0, total = 0, semReserva = 0, descoberto = 0;
    for (const g of debitoPropertyGroups) {
      const plano = planos.get(g.id);
      if (!plano) continue;
      em30 += coletaAte(plano, g.totalDueCents, 30);
      em90 += coletaAte(plano, g.totalDueCents, 90);
      total += plano.cobertoCents;
      descoberto += plano.descobertoCents;
      if (!plano.proxima) semReserva++;
    }
    return { em30, em90, total, semReserva, descoberto };
  }, [reservasPorDono, debitoPropertyGroups, planos]);

  const subtitulo = loading
    ? undefined
    : `${cobrancasEmAberto.length} em aberto · ${formatarBRL(totalAReceber)} a receber`;

  const abas: Array<{ valor: Aba; rotulo: string; quantidade?: number; tom: "success" | "destructive" | "neutral" }> = [
    { valor: "abertas", rotulo: "Em aberto", quantidade: loading ? undefined : cobrancasEmAberto.length, tom: "success" },
    { valor: "debito", rotulo: "Débito em reserva", quantidade: loading ? undefined : debitoCharges.length, tom: "destructive" },
    { valor: "recorrentes", rotulo: "Recorrentes", tom: "neutral" },
  ];

  return (
    <PaginaInterna
      largura="larga"
      comNavInferior
      cabecalho={
        <CabecalhoPagina
          titulo="Cobranças"
          subtitulo={subtitulo}
          icone={<DollarSign />}
          tom="success"
          voltarPara="/painel"
          acoes={
            <>
              <Button variant="outline" size="sm" className="hidden h-9 sm:inline-flex" onClick={() => navigate("/admin/relatorio-cobrancas")}>
                <BarChart3 className="h-4 w-4" />
                Histórico
              </Button>
              <Button size="sm" className="h-9" onClick={() => navigate("/nova-cobranca")}>
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Nova cobrança</span>
                <span className="sr-only sm:hidden">Nova cobrança</span>
              </Button>
            </>
          }
          abaixo={
            <BarraFiltros role="tablist" aria-label="Seções de cobranças">
              {abas.map((aba) => (
                <AbaPilula
                  key={aba.valor}
                  ativa={activeTab === aba.valor}
                  quantidade={aba.quantidade}
                  tom={aba.tom}
                  onClick={() => setActiveTab(aba.valor)}
                >
                  {aba.rotulo}
                </AbaPilula>
              ))}
            </BarraFiltros>
          }
        />
      }
    >
      {/* Saldo credor dos proprietários */}
      {ownerCredits.length > 0 && (
        <CaixaOperacao
          icone={<CreditCard />}
          titulo="Saldo credor disponível"
          tom="success"
          selos={<SeloContagem tom="success">{ownerCredits.length}</SeloContagem>}
          subcabecalho={<p className="text-xs text-muted-foreground">Entra sozinho no débito em reserva. O proprietário também pode usar pelo portal.</p>}
        >
          <div className="space-y-1.5">
            {ownerCredits.map((oc) => (
              <div key={oc.owner_id} className="flex items-center justify-between gap-3 px-1 text-sm">
                <span className="truncate text-foreground">{oc.owner_name}</span>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-semibold tabular-nums text-success">{formatarBRL(oc.total_cents)}</span>
                  <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => setAbaterDe(oc)}>
                    Abater
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CaixaOperacao>
      )}

      {/* Aba: cobranças em aberto */}
      {activeTab === "abertas" && (
        <div className="space-y-4" role="tabpanel">
          <ReserveDebitsTable />

          <Card className="rounded-xl border-border/70 p-3 md:p-4">
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  placeholder="Buscar por imóvel, proprietário ou título…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  aria-label="Buscar cobranças"
                />
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 p-3">
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="select-all"
                    checked={todasVisiveisSelecionadas}
                    onCheckedChange={toggleSelectAll}
                    disabled={cobrancasVisiveis.length === 0}
                    aria-label="Selecionar todas as cobranças visíveis"
                  />
                  <label htmlFor="select-all" className="cursor-pointer text-sm">
                    {selectedCharges.size === 0
                      ? "Selecionar todas as visíveis"
                      : `${selectedCharges.size} selecionada(s)`}
                  </label>
                </div>

                {selectedCharges.size > 0 && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteDialogOpen(true)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Lixeira ({selectedCharges.size})
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {loading ? (
            <Card className="rounded-xl border-border/70 p-3" aria-busy="true" aria-label="Carregando cobranças">
              <div className="space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            </Card>
          ) : cobrancasEmAberto.length === 0 ? (
            <Card className="rounded-xl border-border/70">
              <EmptyState
                ilustracao="cobrancas"
                title="Nenhuma cobrança em aberto"
                description="As cobranças enviadas aos proprietários aparecem aqui até serem pagas."
                action={
                  <Button onClick={() => navigate("/nova-cobranca")}>
                    <Plus className="h-4 w-4" />
                    Nova cobrança
                  </Button>
                }
              />
            </Card>
          ) : propertyGroups.length === 0 ? (
            <Card className="rounded-xl border-border/70">
              <EmptyState
                ilustracao="busca"
                title="Nenhuma cobrança com essa busca"
                description="Tente outro imóvel, proprietário ou título."
                action={
                  <Button variant="outline" onClick={() => setSearchTerm("")}>
                    Limpar busca
                  </Button>
                }
              />
            </Card>
          ) : (
            <OpenChargesTable
              propertyGroups={propertyGroups}
              selectedCharges={selectedCharges}
              onToggleChargeSelection={toggleChargeSelection}
              onEditCharge={handleEdit}
              planos={planosEmAberto}
              carregandoReservas={carregandoReservas}
            />
          )}
        </div>
      )}

      {/* Aba: débito em reserva */}
      {activeTab === "debito" && (
        <div className="space-y-4" role="tabpanel">
          {debitoPropertyGroups.length > 0 && (
            <Card className="rounded-xl border-destructive/30 bg-destructive/10">
              <CardContent className="py-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total a debitar em reserva</p>
                    <p className="text-3xl font-bold tabular-nums text-destructive">{formatarBRL(totalADebitar)}</p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>{debitoCharges.length} {debitoCharges.length === 1 ? "cobrança" : "cobranças"}</p>
                    <p>{debitoPropertyGroups.length} {debitoPropertyGroups.length === 1 ? "proprietário" : "proprietários"}</p>
                  </div>
                </div>
                <div className="mt-4 border-t border-destructive/30 pt-3">
                  <p className="text-xs font-medium text-muted-foreground">Coleta prevista nas próximas reservas</p>
                  {previsaoColeta ? (
                    <>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        <div>
                          <p className="text-lg font-bold tabular-nums text-foreground">{formatarBRL(previsaoColeta.em30)}</p>
                          <p className="text-[11px] text-muted-foreground">check-in em até 30 dias</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold tabular-nums text-foreground">{formatarBRL(previsaoColeta.em90)}</p>
                          <p className="text-[11px] text-muted-foreground">em até 90 dias</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold tabular-nums text-foreground">{formatarBRL(previsaoColeta.total)}</p>
                          <p className="text-[11px] text-muted-foreground">com todas as reservas à frente</p>
                        </div>
                      </div>
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        {previsaoColeta.descoberto > 0
                          ? `${formatarBRL(previsaoColeta.descoberto)} não têm reserva que cubra${previsaoColeta.semReserva > 0 ? ` (${previsaoColeta.semReserva} ${previsaoColeta.semReserva === 1 ? "proprietário sem reserva" : "proprietários sem reserva"} à frente)` : ""}. `
                          : "As reservas à frente cobrem toda a dívida. "}
                        Teto de cada reserva: a parte do proprietário nela, estimada como nos resultados (diárias − taxa do canal − comissão RIOS).
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-xs text-muted-foreground">{carregandoReservas ? "Buscando as reservas…" : "—"}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {debitoPropertyGroups.length === 0 ? (
            <Card className="rounded-xl border-border/70">
              <EmptyState
                icon={<Receipt className="h-6 w-6" />}
                title="Nenhuma cobrança em aberto para debitar"
                description="Cobranças em aberto (vencidas ou não) aparecem aqui para o débito em reserva."
              />
            </Card>
          ) : (
            <div className="space-y-3">
              {debitoPropertyGroups.map((group) => (
                <Card
                  key={group.id}
                  role="button"
                  tabIndex={0}
                  className="cursor-pointer rounded-xl border-destructive/30 bg-destructive/10 transition-colors hover:bg-destructive/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => openCalculator(group)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openCalculator(group);
                    }
                  }}
                >
                  <CardContent className="py-4">
                    <div className="flex items-center gap-4">
                      <MiniaturaImovel url={group.cover_photo_url} alt={group.name} fallback={<Building2 />} tamanho="h-14 w-14" />

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold break-words">{group.ownerName}</p>
                        <p className="text-sm text-muted-foreground break-words">{group.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <SeloContagem tom="destructive">
                            {group.charges.length} cobrança{group.charges.length > 1 ? 's' : ''}
                          </SeloContagem>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-right">
                        <div>
                          <p className="text-lg font-bold tabular-nums text-destructive">{formatarBRL(group.totalDueCents)}</p>
                          <p className="text-xs text-muted-foreground">a debitar</p>
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          className="border-destructive/30 hover:bg-destructive/10"
                          aria-label={`Calcular débito em reserva de ${group.ownerName}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            openCalculator(group);
                          }}
                        >
                          <Calculator className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <PrevisaoReserva className="mt-3" plano={planos.get(group.id)} carregando={carregandoReservas} />

                    <div className="mt-3 space-y-1 border-t border-destructive/30 pt-3">
                      {group.charges.slice(0, 3).map((charge) => (
                        <div key={charge.id} className="flex justify-between gap-2 text-sm">
                          <span className="min-w-0 flex-1 truncate text-muted-foreground">{charge.property?.name || "Sem imóvel"} · {charge.title}</span>
                          <span className="font-medium tabular-nums">{formatarBRL(valorDevido(charge))}</span>
                        </div>
                      ))}
                      {group.charges.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          + {group.charges.length - 3} mais
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="border-t pt-4">
            <ReserveRetentionsHistory
              title="Débitos retroativos já efetuados"
              emptyDescription="Nenhum débito retroativo em reserva foi registrado ainda."
            />
          </div>
        </div>
      )}

      {/* Aba: contas recorrentes */}
      {activeTab === "recorrentes" && (
        <div className="space-y-4" role="tabpanel">
          <RecurringChargesPanel />
        </div>
      )}

      <EditChargeDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        charge={editingCharge}
        onSuccess={() => {
          fetchCharges();
          fetchDebitoCharges();
        }}
      />

      <ConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Mover cobranças para a lixeira?"
        description={`${selectedCharges.size} cobrança(s) deixam de ser cobradas e saem dos relatórios.`}
        confirmLabel="Mover para a lixeira"
        variant="destructive"
        onConfirm={handleDeleteSelected}
        loading={deleting}
      />

      <ConfirmationDialog
        open={!!abaterDe}
        onOpenChange={(v) => !v && setAbaterDe(null)}
        title="Abater o saldo credor?"
        description={abaterDe ? `${formatarBRL(abaterDe.total_cents)} de ${abaterDe.owner_name} serão usados nas cobranças em aberto dele, do vencimento mais antigo para o mais novo. Cobrança coberta por inteiro fica paga. O proprietário é avisado no portal.` : ""}
        confirmLabel="Abater"
        onConfirm={abaterSaldo}
        loading={abatendo}
      />

      <DebitoReservaCalculator
        open={calculatorOpen}
        onOpenChange={setCalculatorOpen}
        propertyName={selectedPropertyForCalc ? `${selectedPropertyForCalc.ownerName} — ${selectedPropertyForCalc.name}` : ""}
        totalDebtCents={selectedPropertyForCalc?.totalDueCents || 0}
        chargeIds={selectedChargeIdsForCalc}
        onDebitConfirmed={handleDebitConfirmed}
      />
    </PaginaInterna>
  );
};

export default GerenciarCobrancas;
