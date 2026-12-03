import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Calculator, DollarSign, Copy, Check, Send, CalendarIcon, Loader2, Plus, Trash2, Zap, Clock, FileText, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { aplicarSaldoCredor, buscarSaldoCredor } from "@/lib/saldoCredor";
import { planoDeColeta, quandoChega, useProximasReservasPorProprietario, type ReservaPrevista } from "@/lib/previsaoDebito";
import { formatarBRL, formatarData } from "@/lib/cobrancaMeta";
import { infoCanal } from "@/lib/resultadosImovel";
import { SeloCobertura } from "@/components/cobrancas/PrevisaoReserva";

interface DebitoReservaCalculatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyName: string;
  totalDebtCents: number;
  chargeId?: string;
  chargeIds?: string[];
  onDebitConfirmed?: () => void;
}

interface ReservationInput {
  id: string;
  ownerValue: string;
  date: Date | undefined;
}

const DEFAULT_BASE_COMMISSION = "20";

const newReservation = (): ReservationInput => ({
  id: crypto.randomUUID(),
  ownerValue: "",
  date: undefined,
});

const parseValue = (value: string): number => {
  const normalized = value.replace(",", ".");
  const parsed = parseFloat(normalized);
  return isNaN(parsed) ? 0 : parsed;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

export const DebitoReservaCalculator = ({
  open,
  onOpenChange,
  propertyName,
  totalDebtCents,
  chargeId,
  chargeIds,
  onDebitConfirmed,
}: DebitoReservaCalculatorProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"schedule" | "retro" | "manual">("schedule");
  const [reservations, setReservations] = useState<ReservationInput[]>([newReservation()]);
  const [retroReservations, setRetroReservations] = useState<Array<{ id: string; date: Date | undefined; ownerValue: string; retained: string }>>([
    { id: crypto.randomUUID(), date: new Date(), ownerValue: "", retained: "" },
  ]);
  const [manualReason, setManualReason] = useState<string>("");
  const [manualDescription, setManualDescription] = useState<string>("");
  const [manualAmount, setManualAmount] = useState<string>("");
  const [manualDate, setManualDate] = useState<Date | undefined>(new Date());
  const [baseCommission, setBaseCommission] = useState<string>(DEFAULT_BASE_COMMISSION);
  const [copied, setCopied] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);


  const idsToProcess = chargeIds || (chargeId ? [chargeId] : []);
  const hasCharges = idsToProcess.length > 0;

  const { data: ownerId = null, isLoading: carregandoDono } = useQuery({
    queryKey: ["dono-da-cobranca", idsToProcess[0]],
    enabled: open && hasCharges,
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("charges").select("owner_id").eq("id", idsToProcess[0]).maybeSingle();
      if (error) throw error;
      return data?.owner_id ?? null;
    },
  });

  // Saldo credor do proprietário: entra na conta antes do débito, não acumula.
  const { data: saldoCredorCents = 0 } = useQuery({
    queryKey: ["saldo-credor-calculadora", ownerId],
    enabled: open && !!ownerId,
    queryFn: () => buscarSaldoCredor(ownerId!),
  });
  const abatimentoCents = Math.min(saldoCredorCents, totalDebtCents);

  // Próximas estadias do proprietário (cache da Hostex), com a parte dele estimada como nos resultados.
  const { data: reservasPorDono, isLoading: carregandoLista } = useProximasReservasPorProprietario(open && !!ownerId);
  const carregandoReservas = carregandoDono || carregandoLista;
  const planoReservas = planoDeColeta(totalDebtCents - abatimentoCents, ownerId ? reservasPorDono?.get(ownerId) : undefined);

  const usarReservas = (lista: ReservaPrevista[]) => {
    const comValor = lista.filter((r) => (r.parteProprietarioCents ?? 0) > 0);
    if (comValor.length === 0) return;
    setReservations(comValor.map((r) => ({
      id: crypto.randomUUID(),
      ownerValue: ((r.parteProprietarioCents ?? 0) / 100).toFixed(2).replace(".", ","),
      date: parseISO(r.checkIn),
    })));
    const pct = comValor[0].comissaoPct;
    if (pct != null) setBaseCommission(String(pct).replace(".", ","));
  };
  const comissoesDiferentes = new Set(planoReservas.usadas.map((r) => r.comissaoPct)).size > 1;

  /**
   * Abate o saldo credor nas cobranças antes de qualquer débito. Devolve as
   * cobranças que ainda têm valor a pagar (as quitadas pelo saldo saem do débito).
   */
  const abaterSaldoAntes = async (): Promise<string[]> => {
    if (saldoCredorCents <= 0) return idsToProcess;
    const resultado = await aplicarSaldoCredor({ cobrancas: idsToProcess });
    const quitadas = new Set(resultado.cobrancas.filter((c) => c.quitada).map((c) => c.id));
    return idsToProcess.filter((id) => !quitadas.has(id));
  };

  const atualizarListas = () => {
    queryClient.invalidateQueries({ queryKey: ["saldo-credor-calculadora"] });
    queryClient.invalidateQueries({ queryKey: ["reserve-retentions-by-owner"] });
    queryClient.invalidateQueries({ queryKey: ["owner-credits"] });
  };

  const baseCommissionNum = parseValue(baseCommission);
  const totalDebt = (totalDebtCents - abatimentoCents) / 100;

  // Sum of gross reservation values across all reservations
  const reservationData = reservations.map((r) => {
    const owner = parseValue(r.ownerValue);
    const gross = owner > 0 && baseCommissionNum < 100 ? owner / (1 - baseCommissionNum / 100) : 0;
    return { ...r, ownerNum: owner, gross };
  });

  const totalGross = reservationData.reduce((sum, r) => sum + r.gross, 0);
  const totalOwner = reservationData.reduce((sum, r) => sum + r.ownerNum, 0);

  // Single extra% applied to ALL reservations to cover the debt collectively
  const extraPercentExact = totalGross > 0 ? (totalDebt / totalGross) * 100 : 0;
  const extraPercentRounded = Math.ceil(extraPercentExact);
  const totalCommissionToSet = baseCommissionNum + extraPercentRounded;

  // Per reservation: how much it covers and what owner receives
  const perReservation = reservationData.map((r) => {
    const coverage = (extraPercentRounded / 100) * r.gross;
    const receives = Math.max(0, r.ownerNum - coverage);
    return { ...r, coverage, receives };
  });

  const totalCoverage = perReservation.reduce((sum, r) => sum + r.coverage, 0);
  const totalReceives = perReservation.reduce((sum, r) => sum + r.receives, 0);
  const remaining = Math.max(0, totalDebt - totalCoverage);

  const updateReservation = (id: string, patch: Partial<ReservationInput>) => {
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeReservation = (id: string) => {
    setReservations((prev) => (prev.length === 1 ? prev : prev.filter((r) => r.id !== id)));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(totalCommissionToSet.toFixed(0));
      setCopied(true);
      toast({ title: "Copiado!", description: "Comissão copiada" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Erro ao copiar", variant: "destructive" });
    }
  };

  const allReservationsValid = perReservation.every((r) => r.ownerNum > 0 && r.date);
  const saldoQuitaTudo = abatimentoCents > 0 && totalDebtCents - abatimentoCents <= 0;
  const canConfirm =
    hasCharges && (saldoQuitaTudo || (baseCommissionNum > 0 && allReservationsValid && perReservation.length > 0));

  const handleConfirmDebit = async () => {
    if (!canConfirm) {
      toast({ title: "Preencha todas as reservas (valor + data)", variant: "destructive" });
      return;
    }

    setIsConfirming(true);
    try {
      const idsComDivida = await abaterSaldoAntes();
      if (idsComDivida.length === 0) {
        toast({ title: "Saldo credor quitou tudo", description: "Não sobrou nada para debitar em reserva." });
        atualizarListas();
        onDebitConfirmed?.();
        onOpenChange(false);
        return;
      }
      const reservationsPayload = perReservation.map((r) => ({
        date: format(r.date!, "yyyy-MM-dd"),
        owner_value_cents: Math.round(r.ownerNum * 100),
        owner_receives_cents: Math.round(r.receives * 100),
        coverage_cents: Math.round(r.coverage * 100),
      }));

      const { error } = await supabase.functions.invoke("debit-reserve", {
        body: {
          chargeIds: idsComDivida,
          reserveDate: reservationsPayload[0].date, // primary check-in for backward compat
          ownerValueCents: Math.round(totalOwner * 100),
          baseCommissionPercent: baseCommissionNum,
          extraCommissionPercent: extraPercentRounded,
          extraCommissionPercentExact: extraPercentExact,
          totalCommissionPercent: totalCommissionToSet,
          ownerReceivesCents: Math.round(totalReceives * 100),
          reservations: reservationsPayload,
        },
      });

      if (error) throw error;

      toast({
        title: "Débito confirmado!",
        description: `${idsComDivida.length} cobrança(s) em ${reservationsPayload.length} reserva(s)${abatimentoCents > 0 ? `, com ${formatCurrency(abatimentoCents / 100)} de saldo credor abatido` : ""}.`,
      });
      atualizarListas();
      onDebitConfirmed?.();
      onOpenChange(false);
      setReservations([newReservation()]);
    } catch (error: any) {
      toast({
        title: "Erro ao confirmar débito",
        description: error.message || "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setIsConfirming(false);
    }
  };

  // ----- Retro mode calculations -----
  const retroRows = retroReservations.map((r) => {
    const ownerNum = parseValue(r.ownerValue);
    const retainedNum = parseValue(r.retained);
    return { ...r, ownerNum, retainedNum };
  });
  const retroTotalRetained = retroRows.reduce((s, r) => s + r.retainedNum, 0);
  const retroTotalOwner = retroRows.reduce((s, r) => s + r.ownerNum, 0);
  const retroSurplus = retroTotalRetained - totalDebt;
  const retroCanConfirm =
    hasCharges &&
    retroRows.length > 0 &&
    retroRows.every((r) => r.retainedNum > 0 && r.date && r.ownerNum >= r.retainedNum);

  const handleConfirmRetro = async () => {
    if (!retroCanConfirm) {
      toast({
        title: "Preencha todas as reservas",
        description: "Cada reserva precisa de data, valor bruto e valor retido (retido ≤ bruto).",
        variant: "destructive",
      });
      return;
    }
    setIsConfirming(true);
    try {
      await abaterSaldoAntes();
      const payload = {
        chargeIds: idsToProcess,
        reservations: retroRows.map((r) => ({
          date: format(r.date!, "yyyy-MM-dd"),
          owner_value_cents: Math.round(r.ownerNum * 100),
          retained_cents: Math.round(r.retainedNum * 100),
        })),
      };
      const { data: result, error } = await supabase.functions.invoke("debit-reserve-now", { body: payload });
      if (error) throw error;
      const applied = (result as any)?.totalAppliedCents ?? 0;
      const surplus = (result as any)?.surplusCents ?? 0;
      toast({
        title: "Retenção aplicada nas cobranças",
        description: `${formatCurrency(applied / 100)} descontados das cobranças em aberto${surplus > 0 ? `. Sobra de ${formatCurrency(surplus / 100)} ficou como saldo credor.` : "."}`,
      });
      atualizarListas();
      onDebitConfirmed?.();
      onOpenChange(false);
      setRetroReservations([{ id: crypto.randomUUID(), date: new Date(), ownerValue: "", retained: "" }]);
    } catch (error: any) {
      toast({
        title: "Erro ao registrar débito",
        description: error.message || "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setIsConfirming(false);
    }
  };

  // ----- Manual (não-reserva) -----
  const manualAmountNum = parseValue(manualAmount);
  const manualCanConfirm =
    hasCharges && manualAmountNum > 0 && manualDescription.trim().length >= 5 && !!manualDate;

  const handleConfirmManual = async () => {
    if (!manualCanConfirm) {
      toast({
        title: "Preencha o registro",
        description: "Informe valor, data e uma descrição do que aconteceu.",
        variant: "destructive",
      });
      return;
    }
    setIsConfirming(true);
    try {
      await abaterSaldoAntes();
      const { data: result, error } = await supabase.functions.invoke("credit-manual", {
        body: {
          chargeIds: idsToProcess,
          amountCents: Math.round(manualAmountNum * 100),
          description: manualDescription.trim(),
          reason: manualReason.trim() || undefined,
          occurredAt: format(manualDate!, "yyyy-MM-dd"),
        },
      });
      if (error) throw error;
      const applied = (result as any)?.totalAppliedCents ?? 0;
      const surplus = (result as any)?.surplusCents ?? 0;
      toast({
        title: "Crédito registrado",
        description: `${formatCurrency(applied / 100)} aplicados nas cobranças em aberto${surplus > 0 ? `. Sobra de ${formatCurrency(surplus / 100)} ficou como saldo credor.` : "."}`,
      });
      atualizarListas();
      onDebitConfirmed?.();
      onOpenChange(false);
      setManualReason("");
      setManualDescription("");
      setManualAmount("");
      setManualDate(new Date());
    } catch (error: any) {
      toast({
        title: "Erro ao registrar crédito",
        description: error.message || "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Débito / Crédito do Proprietário
          </DialogTitle>
          <DialogDescription>
            <span className="font-medium">{propertyName}</span>
          </DialogDescription>
        </DialogHeader>

        <Tabs value={mode} onValueChange={(v) => setMode(v as "schedule" | "retro" | "manual")}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="schedule" className="gap-1">
              <Clock className="h-3 w-3" /> Agendar
            </TabsTrigger>
            <TabsTrigger value="retro" className="gap-1">
              <Zap className="h-3 w-3" /> Retroativo
            </TabsTrigger>
            <TabsTrigger value="manual" className="gap-1">
              <FileText className="h-3 w-3" /> Outro
            </TabsTrigger>
          </TabsList>


          <TabsContent value="schedule" className="space-y-4 mt-4">
          <Card className="bg-destructive/10 border-destructive/30">
            <CardContent className="pt-4 pb-4 text-center">
              <p className="text-sm text-muted-foreground">Dívida Total a Cobrir</p>
              <p className="text-2xl font-bold text-destructive">{formatCurrency(totalDebt)}</p>
              {abatimentoCents > 0 && <LinhaSaldoCredor abatimentoCents={abatimentoCents} brutoCents={totalDebtCents} />}
            </CardContent>
          </Card>

          {saldoQuitaTudo && hasCharges && (
            <Button onClick={handleConfirmDebit} disabled={isConfirming} className="w-full" size="lg">
              {isConfirming ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wallet className="mr-2 h-4 w-4" />}
              Quitar com o saldo credor
            </Button>
          )}


          {hasCharges && !saldoQuitaTudo && (
            <Card className="border-border/70">
              <CardContent className="space-y-2 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-sm font-medium">
                    <CalendarIcon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    Próximas reservas do proprietário
                  </p>
                  {!carregandoReservas && <SeloCobertura plano={planoReservas} />}
                </div>
                {carregandoReservas ? (
                  <p className="text-xs text-muted-foreground">Buscando as reservas…</p>
                ) : planoReservas.reservas.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Nenhuma reserva aceita à frente nos imóveis do proprietário. Preencha à mão quando houver.</p>
                ) : (
                  <>
                    <ul className="max-h-48 space-y-1 overflow-y-auto">
                      {planoReservas.reservas.slice(0, 12).map((r) => {
                        const usada = planoReservas.usadas.includes(r);
                        return (
                          <li key={r.codigo}>
                            <button
                              type="button"
                              onClick={() => usarReservas([r])}
                              className={cn(
                                "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                usada && "bg-primary/5",
                              )}
                              title="Usar só esta reserva no cálculo"
                            >
                              <span className="min-w-0">
                                <span className="font-medium tabular-nums">{formatarData(r.checkIn, "dd/MM")} a {formatarData(r.checkOut, "dd/MM")}</span>
                                <span className="text-muted-foreground"> · {quandoChega(r.checkIn)} · {r.imovel} · {infoCanal(r.canal).rotulo}</span>
                              </span>
                              <span className="shrink-0 font-semibold tabular-nums">
                                {r.parteProprietarioCents != null ? formatarBRL(r.parteProprietarioCents) : "—"}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    {planoReservas.usadas.length > 0 && (
                      <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => usarReservas(planoReservas.usadas)}>
                        Usar {planoReservas.usadas.length === 1 ? "a próxima reserva" : `as ${planoReservas.usadas.length} reservas que cobrem a dívida`}
                      </Button>
                    )}
                    <p className="text-[11px] text-muted-foreground">
                      Valor = parte do proprietário estimada como nos resultados: diárias − taxa do canal − comissão RIOS do imóvel. Confira no relatório antes de confirmar.
                      {comissoesDiferentes && " Os imóveis têm comissões diferentes: a comissão base abaixo fica a da primeira reserva."}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          <div className="space-y-2">
            <Label htmlFor="base-commission">Comissão Base (%)</Label>
            <Input
              id="base-commission"
              type="text"
              inputMode="decimal"
              placeholder="20"
              value={baseCommission}
              onChange={(e) => {
                const v = e.target.value;
                if (/^[0-9]*[,.]?[0-9]*$/.test(v) || v === "") setBaseCommission(v);
              }}
              className="text-lg"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-1">
                <DollarSign className="h-3 w-3" />
                Reservas para cobrir a dívida
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReservations((p) => [...p, newReservation()])}
              >
                <Plus className="h-3 w-3 mr-1" /> Adicionar reserva
              </Button>
            </div>

            {perReservation.map((r, idx) => (
              <Card key={r.id} className="border-muted">
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      Reserva {idx + 1}
                    </span>
                    {reservations.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => removeReservation(r.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="text"
                      inputMode="decimal"
                      placeholder="Valor proprietário R$"
                      value={r.ownerValue}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (/^[0-9]*[,.]?[0-9]*$/.test(v) || v === "")
                          updateReservation(r.id, { ownerValue: v });
                      }}
                    />
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "justify-start text-left font-normal",
                            !r.date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {r.date ? format(r.date, "dd/MM/yy", { locale: ptBR }) : "Check-in"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={r.date}
                          onSelect={(d) => updateReservation(r.id, { date: d })}
                          locale={ptBR}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  {r.ownerNum > 0 && baseCommissionNum > 0 && extraPercentRounded > 0 && (
                    <div className="flex justify-between text-xs text-muted-foreground pt-1">
                      <span>Cobre: <strong className="text-warning">{formatCurrency(r.coverage)}</strong></span>
                      <span>Receberá: <strong className="text-foreground">{formatCurrency(r.receives)}</strong></span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {totalOwner > 0 && baseCommissionNum > 0 && (
            <>
              <Separator />

              <Card className="bg-gradient-to-r from-primary/20 to-primary/10 border-primary/30">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Comissão única a configurar em {perReservation.length} reserva(s)
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <p className="text-4xl font-bold text-primary">
                      {totalCommissionToSet.toFixed(0)}%
                    </p>
                    <Button variant="outline" size="icon" className="h-10 w-10" onClick={handleCopy}>
                      {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Base {baseCommissionNum.toFixed(0)}% + {extraPercentRounded}% extra (exato:{" "}
                    {extraPercentExact.toFixed(2).replace(".", ",")}%)
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-muted/50">
                <CardContent className="p-3 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Valor total proprietário:</span>
                    <span className="font-medium">{formatCurrency(totalOwner)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Desconto total p/ dívida:</span>
                    <span className="font-medium text-destructive">- {formatCurrency(totalCoverage)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Proprietário receberá no total:</span>
                    <span className="font-bold">{formatCurrency(totalReceives)}</span>
                  </div>
                </CardContent>
              </Card>

              {remaining < 0.01 ? (
                <div className="text-center text-sm text-success bg-success/10 rounded-lg p-2">
                  ✓ Dívida coberta integralmente pelas reservas
                </div>
              ) : (
                <div className="text-center text-sm text-warning bg-warning/10 rounded-lg p-2">
                  ⚠️ Restará {formatCurrency(remaining)} de dívida — adicione mais reservas
                </div>
              )}

              {hasCharges && (
                <Button
                  onClick={handleConfirmDebit}
                  disabled={!canConfirm || isConfirming}
                  className="w-full"
                  size="lg"
                >
                  {isConfirming ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processando...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" /> Confirmar Débito e Notificar
                    </>
                  )}
                </Button>
              )}
            </>
          )}

          <div className="text-xs text-muted-foreground bg-muted/30 rounded p-2">
            <strong>Como funciona:</strong> A mesma comissão extra é aplicada em todas as reservas
            adicionadas, distribuindo a dívida proporcionalmente ao valor de cada uma. O
            proprietário recebe um e-mail listando todas as reservas envolvidas.
          </div>
          </TabsContent>

          <TabsContent value="retro" className="space-y-4 mt-4">
            <Card className="bg-destructive/10 border-destructive/30">
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-sm text-muted-foreground">Dívida Total das Cobranças</p>
                <p className="text-2xl font-bold text-destructive">{formatCurrency(totalDebt)}</p>
                {abatimentoCents > 0 && <LinhaSaldoCredor abatimentoCents={abatimentoCents} brutoCents={totalDebtCents} />}
              </CardContent>
            </Card>

            <div className="text-xs text-muted-foreground bg-info/10 border border-info/20 rounded p-3">
              <strong>Retenção retroativa:</strong> registre reservas em que o valor já foi retido.
              O valor total retido vira <strong>saldo credor do proprietário</strong> e fica disponível para abater
              cobranças em aberto ou futuras. As cobranças <strong>continuam na lista</strong> até serem quitadas.
              O proprietário é notificado por e-mail e no app.
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-1">
                  <DollarSign className="h-3 w-3" />
                  Reservas com valor retido
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setRetroReservations((p) => [
                      ...p,
                      { id: crypto.randomUUID(), date: new Date(), ownerValue: "", retained: "" },
                    ])
                  }
                >
                  <Plus className="h-3 w-3 mr-1" /> Adicionar
                </Button>
              </div>

              {retroRows.map((r, idx) => (
                <Card key={r.id} className="border-muted">
                  <CardContent className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        Reserva {idx + 1}
                      </span>
                      {retroReservations.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() =>
                            setRetroReservations((p) => p.filter((x) => x.id !== r.id))
                          }
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "justify-start text-left font-normal w-full",
                            !r.date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {r.date
                            ? format(r.date, "dd/MM/yyyy", { locale: ptBR })
                            : "Check-in da reserva"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={r.date}
                          onSelect={(d) =>
                            setRetroReservations((p) =>
                              p.map((x) => (x.id === r.id ? { ...x, date: d } : x))
                            )
                          }
                          locale={ptBR}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Valor bruto (R$)</Label>
                        <Input
                          type="text"
                          inputMode="decimal"
                          placeholder="0,00"
                          value={r.ownerValue}
                          onChange={(e) => {
                            const v = e.target.value;
                            if (/^[0-9]*[,.]?[0-9]*$/.test(v) || v === "")
                              setRetroReservations((p) =>
                                p.map((x) => (x.id === r.id ? { ...x, ownerValue: v } : x))
                              );
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Retido (R$)</Label>
                        <Input
                          type="text"
                          inputMode="decimal"
                          placeholder="0,00"
                          value={r.retained}
                          onChange={(e) => {
                            const v = e.target.value;
                            if (/^[0-9]*[,.]?[0-9]*$/.test(v) || v === "")
                              setRetroReservations((p) =>
                                p.map((x) => (x.id === r.id ? { ...x, retained: v } : x))
                              );
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Separator />

            <Card className="bg-muted/50">
              <CardContent className="p-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total bruto das reservas:</span>
                  <span className="font-medium">{formatCurrency(retroTotalOwner)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total retido:</span>
                  <span className="font-medium text-destructive">
                    - {formatCurrency(retroTotalRetained)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Dívida das cobranças:</span>
                  <span className="font-medium">{formatCurrency(totalDebt)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-success">
                  <span className="font-medium">Saldo credor a gerar:</span>
                  <span className="font-bold">+ {formatCurrency(retroTotalRetained)}</span>
                </div>
                {retroSurplus < -0.005 && (
                  <p className="text-xs text-muted-foreground">
                    O saldo credor não cobre toda a dívida — restarão {formatCurrency(-retroSurplus)} em aberto nas cobranças.
                  </p>
                )}
                {retroSurplus > 0.005 && (
                  <p className="text-xs text-muted-foreground">
                    Sobra de {formatCurrency(retroSurplus)} permanece como crédito após quitar as cobranças selecionadas.
                  </p>
                )}
              </CardContent>
            </Card>

            {hasCharges && (
              <Button
                onClick={handleConfirmRetro}
                disabled={!retroCanConfirm || isConfirming}
                className="w-full"
                size="lg"
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registrando...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" /> Registrar retenção como saldo credor
                  </>
                )}
              </Button>
            )}
          </TabsContent>

          <TabsContent value="manual" className="space-y-4 mt-4">
            <Card className="bg-destructive/10 border-destructive/30">
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-sm text-muted-foreground">Dívida Total das Cobranças</p>
                <p className="text-2xl font-bold text-destructive">{formatCurrency(totalDebt)}</p>
                {abatimentoCents > 0 && <LinhaSaldoCredor abatimentoCents={abatimentoCents} brutoCents={totalDebtCents} />}
              </CardContent>
            </Card>

            <div className="text-xs text-muted-foreground bg-info/10 border border-info/20 rounded p-3">
              <strong>Registro avulso (sem reserva):</strong> use para compensações financeiras por danos,
              acertos negociados por fora, reembolsos ou qualquer valor já quitado de outra forma.
              O valor é aplicado nas cobranças em aberto (mais antigas primeiro) e a sobra fica como
              <strong> saldo credor</strong>. O proprietário vê o registro e a explicação no portal e recebe e-mail.
            </div>

            <div className="space-y-2">
              <Label htmlFor="manual-reason">Motivo (título curto)</Label>
              <Input
                id="manual-reason"
                placeholder="Ex.: Compensação por danos / Acerto negociado por fora"
                value={manualReason}
                onChange={(e) => setManualReason(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Valor (R$)</Label>
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="0,00"
                  value={manualAmount}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (/^[0-9]*[,.]?[0-9]*$/.test(v) || v === "") setManualAmount(v);
                  }}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Data do ocorrido</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "justify-start text-left font-normal w-full",
                        !manualDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {manualDate ? format(manualDate, "dd/MM/yyyy", { locale: ptBR }) : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={manualDate}
                      onSelect={setManualDate}
                      locale={ptBR}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="manual-description">O que aconteceu?</Label>
              <Textarea
                id="manual-description"
                rows={4}
                placeholder="Descreva o acordo/ocorrência que gerou esse valor. Este texto fica registrado e visível para o proprietário."
                value={manualDescription}
                onChange={(e) => setManualDescription(e.target.value)}
              />
            </div>

            <Separator />

            <Card className="bg-muted/50">
              <CardContent className="p-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valor a registrar:</span>
                  <span className="font-medium">{formatCurrency(manualAmountNum)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Dívida das cobranças:</span>
                  <span className="font-medium">{formatCurrency(totalDebt)}</span>
                </div>
                <Separator />
                {manualAmountNum - totalDebt > 0.005 ? (
                  <p className="text-xs text-success">
                    Sobra de {formatCurrency(manualAmountNum - totalDebt)} ficará como saldo credor.
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Restarão {formatCurrency(Math.max(0, totalDebt - manualAmountNum))} em aberto nas cobranças.
                  </p>
                )}
              </CardContent>
            </Card>

            {hasCharges && (
              <Button
                onClick={handleConfirmManual}
                disabled={!manualCanConfirm || isConfirming}
                className="w-full"
                size="lg"
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registrando...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" /> Registrar e notificar proprietário
                  </>
                )}
              </Button>
            )}
          </TabsContent>

        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

/** Mostra que o saldo credor já entrou na conta da dívida. */
function LinhaSaldoCredor({ abatimentoCents, brutoCents }: { abatimentoCents: number; brutoCents: number }) {
  return (
    <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
      <Wallet className="h-3.5 w-3.5 text-success" aria-hidden="true" />
      {formatCurrency(brutoCents / 100)} das cobranças −{" "}
      <span className="font-medium text-success">{formatCurrency(abatimentoCents / 100)} de saldo credor</span>
    </p>
  );
}
