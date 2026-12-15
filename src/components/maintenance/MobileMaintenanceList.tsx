import { useEffect, useMemo, useRef, useState } from "react";
import { EstadoImovel } from "@/components/listas/EstadoImovel";
import type { JanelaImovel } from "@/hooks/useJanelaImoveis";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Archive,
  ChevronDown,
  ChevronRight,
  Paperclip,
  Download,
  Loader2,
  Plus,
  MessageSquare,
  Pencil,
  Trash2,
  Wrench,
  Search,
  ArrowLeft, CheckCheck, MessagesSquare, ShoppingCart, Undo2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionSkeleton } from "@/components/ui/section-skeleton";
import { Etiqueta } from "@/components/painel/Etiqueta";
import { CaixaVazia } from "@/components/painel/CaixaOperacao";
import type { Tom } from "@/components/painel/tons";
import { cn } from "@/lib/utils";
import { formatBRL } from "@/lib/format";
import { parseBRNumber } from "@/lib/parseBRNumber";
import { rotulosServico } from "@/constants/chargeCategories";
import { QuickAttachUploader } from "@/components/maintenance/QuickAttachUploader";
import { BOARD_OPTIONS, deriveBoard, hasInfiltracao } from "@/lib/maintenanceBoard";
import { WhatsappAcaoLinha, type DonoWhatsapp } from "@/components/maintenance/WhatsappAcaoLinha";
import { AbaPilula, BarraFiltros } from "@/components/painel/PaginaInterna";
import { SeloContagem } from "@/components/painel/CaixaOperacao";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { valorDevido } from "@/lib/cobrancaMeta";
import { COST_RESPONSIBLE_OPTIONS } from "@/components/maintenance/listaTipos";
import { prazoHospede } from "@/lib/prazoHospede";

export interface MobileMaintenanceItem {
  id: string;
  subject: string;
  property: { id: string; name: string } | null;
  created_at: string;
  amount_cents?: number;
  management_contribution_cents?: number;
  service_type?: string;
  list_status?: string;
  attachments_count?: number;
  itemType?: "ticket" | "charge";
  /** Stand-by na lista (tickets.on_hold). Só manutenção. */
  on_hold?: boolean;
  cost_responsible?: string | null;
  owner?: DonoWhatsapp | null;
  guest_charge_dismissed_at?: string | null;
  guest_checkout_date?: string | null;
  whatsapp_status?: string | null;
  whatsapp_enviado_em?: string | null;
  whatsapp_lembrete_status?: string | null;
  whatsapp_lembrete_enviado_em?: string | null;
  whatsapp_lembretes_enviados?: number | null;
}

interface MobileGroupConfig {
  id: string;
  label: string;
  /** Classe de borda esquerda no tom semântico (ex.: "border-l-warning") */
  borderColor: string;
  /** Classe do ponto no tom semântico (ex.: "bg-warning") */
  dotColor: string;
  tom?: Tom;
  /** Grupo de cobrança: o total é "a receber"; nos outros é "previsto". */
  cobranca?: boolean;
}

const LIST_STATUS_LABELS: Record<string, { label: string; tom: Tom }> = {
  em_progresso: { label: "Em Progresso", tom: "warning" },
  feito: { label: "Feito", tom: "success" },
  enviar_proprietario: { label: "Enviar ao Proprietário", tom: "primary" },
};

/** `BOARD_OPTIONS` (src/lib/maintenanceBoard.ts) traz a cor como classe; aqui vira tom. */
const TOM_POR_COR: Record<string, Tom> = {
  "bg-warning": "warning",
  "bg-success": "success",
  "bg-primary": "primary",
  "bg-info": "info",
  "bg-secondary": "secondary",
  "bg-destructive": "destructive",
  "bg-muted-foreground": "neutral",
};
const tomDaCor = (cor?: string): Tom => TOM_POR_COR[cor ?? ""] ?? "neutral";

interface Props {
  groups: MobileGroupConfig[];
  groupedItems: Record<string, MobileMaintenanceItem[]>;
  isLoading: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  unreadCounts: Record<string, number>;
  onOpenDetail: (id: string, isCharge: boolean) => void;
  onOpenChat: (item: MobileMaintenanceItem, isCharge: boolean) => void;
  onOpenAttachments: (item: MobileMaintenanceItem, isCharge: boolean) => void;
  /** Baixa todos os anexos do item num .zip com nome organizado. */
  onDownloadAttachments?: (item: MobileMaintenanceItem) => void;
  downloadingIds?: Set<string>;
  onEdit: (item: MobileMaintenanceItem, isCharge: boolean) => void;
  onDelete: (item: MobileMaintenanceItem, isCharge: boolean) => void;
  /** Tira o item da lista (vai para o Arquivo); o aviso tem "Desfazer". */
  onArchive?: (item: MobileMaintenanceItem, isCharge: boolean) => void;
  onUpdateItem?: (id: string, field: string, value: any, isCharge: boolean) => void;
  onAttachmentAdded?: () => void;
  /** Depois de ligar/desligar ou enviar WhatsApp — recarrega as listas. */
  onWhatsappAtualizado?: () => void;
  onBack: () => void;
  onNew: () => void;
  /** Abre a manutenção como chamado para o proprietário. */
  onDebater?: (item: MobileMaintenanceItem) => void;
  /** Devolve à lista de manutenções um item em debate. */
  onVoltarManutencao?: (item: MobileMaintenanceItem) => void;
  onComprar?: (item: MobileMaintenanceItem) => void;
  /** Quadro "Cobrança de hóspede": marca que o hóspede já foi cobrado. */
  onCobrada?: (item: MobileMaintenanceItem) => void;
  /** Grupos abertos, compartilhados com o desktop (lembrados entre visitas). */
  expanded: Record<string, boolean>;
  onToggleGroup: (id: string) => void;
  /** Quadro escolhido nas pílulas: "todos" ou o id de um grupo. */
  filtroQuadro: string;
  onFiltroQuadro: (id: string) => void;
  /** Estado de hoje e próximo check-out por imóvel (janela_imoveis). */
  janelas?: Map<string, JanelaImovel>;
}

const STATUS_OPTIONS = (Object.keys(LIST_STATUS_LABELS) as Array<keyof typeof LIST_STATUS_LABELS>).map((value) => ({
  value,
  ...LIST_STATUS_LABELS[value],
}));

interface InlineCurrencyProps {
  value: number;
  onSave: (cents: number) => void;
  label: string;
}

function InlineCurrency({ value, onSave, label }: InlineCurrencyProps) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const commit = () => {
    setEditing(false);
    const n = parseBRNumber(text);
    const cents = Math.round(n * 100);
    if (cents !== value) onSave(cents);
  };

  if (editing) {
    return (
      <div
        className="flex items-center gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-[10px] text-muted-foreground">{label}</span>
        <Input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            else if (e.key === "Escape") setEditing(false);
          }}
          inputMode="decimal"
          className="h-7 w-24 text-xs px-2"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setText((value / 100).toFixed(2).replace(".", ","));
        setEditing(true);
      }}
      className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-muted/60 transition-colors"
    >
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <span className="text-xs font-medium text-foreground">
        {formatBRL(value || 0)}
      </span>
    </button>
  );
}

export function MobileMaintenanceList({
  janelas,
  groups,
  groupedItems,
  isLoading,
  search,
  onSearchChange,
  unreadCounts,
  onOpenDetail,
  onOpenChat,
  onOpenAttachments,
  onDownloadAttachments,
  downloadingIds,
  onEdit,
  onWhatsappAtualizado,
  onDelete,
  onArchive,
  onUpdateItem,
  onAttachmentAdded,
  onBack,
  onNew,
  onDebater,
  onVoltarManutencao,
  onComprar,
  onCobrada,
  expanded,
  onToggleGroup,
  filtroQuadro,
  onFiltroQuadro,
}: Props) {

  const totalItems = useMemo(
    () => Object.values(groupedItems).reduce((sum, arr) => sum + arr.length, 0),
    [groupedItems],
  );

  const toggle = onToggleGroup;
  const gruposVisiveis = filtroQuadro === "todos" ? groups : groups.filter((g) => g.id === filtroQuadro);

  return (
    <div className="flex flex-col min-h-screen bg-background pb-24">
      {/* Header fixo */}
      <div className="safe-area-top sticky top-0 z-20 bg-background/95 backdrop-blur border-b">
        <div className="flex items-center gap-2 px-3 py-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0"
            onClick={onBack}
            aria-label="Voltar"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-base font-semibold flex-1 truncate">
            Manutenções
          </h1>
          <Button size="sm" onClick={onNew} className="h-9">
            <Plus className="h-4 w-4 mr-1" /> Novo
          </Button>
        </div>
        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar manutenção, cobrança ou imóvel..."
              className="pl-8 h-9 text-sm"
              aria-label="Buscar"
            />
          </div>
        </div>
        {/* Quadros: toque para ver só um grupo */}
        <BarraFiltros role="tablist" aria-label="Quadros" className="px-3 pb-2">
          <AbaPilula ativa={filtroQuadro === "todos"} quantidade={isLoading ? undefined : totalItems} onClick={() => onFiltroQuadro("todos")}>
            Todos
          </AbaPilula>
          {groups.map((g) => (
            <AbaPilula
              key={g.id}
              ativa={filtroQuadro === g.id}
              quantidade={isLoading ? undefined : (groupedItems[g.id] || []).length}
              tom={g.tom}
              onClick={() => onFiltroQuadro(g.id)}
            >
              {g.label}
            </AbaPilula>
          ))}
        </BarraFiltros>
      </div>

      {/* Conteúdo */}
      <div className="flex-1 px-3 py-3 space-y-3">
        {isLoading ? (
          <SectionSkeleton rows={5} />
        ) : totalItems === 0 ? (
          <EmptyState
            ilustracao={search ? "busca" : "manutencoes"}
            title="Nenhuma manutenção encontrada"
            description={
              search
                ? "Tente ajustar a busca."
                : "Crie a primeira manutenção ou cobrança."
            }
          />
        ) : (
          gruposVisiveis.map((group) => {
            const items = groupedItems[group.id] || [];
            // Com um quadro só escolhido, ele aparece sempre aberto.
            const isOpen = filtroQuadro !== "todos" || (expanded[group.id] ?? false);
            const totalGrupo = items.reduce((soma, i) => soma + valorDevido(i), 0);
            const emDebate = group.id === "em_debate";
            return (
              <div key={group.id} className="space-y-2">
                <button
                  type="button"
                  onClick={() => toggle(group.id)}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors border-l-4",
                    group.borderColor,
                  )}
                >
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <span className="text-sm font-medium flex-1 text-left">
                    {group.label}
                  </span>
                  {totalGrupo > 0 && (
                    <span className="text-[11px] tabular-nums text-muted-foreground">
                      {formatBRL(totalGrupo)} {group.cobranca ? "a receber" : "previsto"}
                    </span>
                  )}
                  <SeloContagem tom={items.length > 0 ? (group.tom ?? "neutral") : "neutral"}>{items.length}</SeloContagem>
                </button>

                {isOpen && (
                  <div className="space-y-2">
                    {items.length === 0 ? (
                      <CaixaVazia icone={<Wrench className="h-5 w-5" />} titulo="Nenhum item neste grupo" />
                    ) : (
                      items.map((item) => {
                        const isCharge = item.itemType === "charge";
                        const unread = unreadCounts[item.id] || 0;
                        const status = item.list_status
                          ? LIST_STATUS_LABELS[item.list_status]
                          : null;
                        return (
                          <Card
                            key={item.id}
                            className={cn(
                              "p-3 cursor-pointer active:bg-muted/40 transition-colors border-l-4",
                              group.borderColor,
                            )}
                            onClick={() => onOpenDetail(item.id, isCharge)}
                          >
                            <div className="flex items-start gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm leading-tight line-clamp-2">
                                  {item.subject}
                                </p>
                                {item.property?.name && (
                                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                    {item.property.name}
                                  </p>
                                )}
                                {item.property && janelas?.get(item.property.id) && (
                                  <EstadoImovel janela={janelas.get(item.property.id)} variante="linha" className="mt-1" />
                                )}
                              </div>
                              {/* Status: editável apenas para tickets (manutenção) */}
                              {emDebate ? (
                                <Etiqueta tom="secondary" className="shrink-0">Em debate</Etiqueta>
                              ) : !isCharge && onUpdateItem ? (
                                <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                                  <Select
                                    value={item.list_status || ""}
                                    onValueChange={(v) =>
                                      onUpdateItem(item.id, "list_status", v, false)
                                    }
                                  >
                                    <SelectTrigger
                                      className="h-7 px-2 py-0 border-0 bg-transparent hover:bg-muted/60 text-xs w-auto gap-1"
                                      aria-label="Status da manutenção"
                                    >
                                      {status ? (
                                        <Etiqueta solida tom={status.tom}>
                                          {status.label}
                                        </Etiqueta>
                                      ) : (
                                        <span className="text-[10px] text-muted-foreground">
                                          Definir status
                                        </span>
                                      )}
                                    </SelectTrigger>
                                    <SelectContent>
                                      {STATUS_OPTIONS.map((opt) => (
                                        <SelectItem key={opt.value} value={opt.value}>
                                          <Etiqueta solida tom={opt.tom}>
                                            {opt.label}
                                          </Etiqueta>
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              ) : (
                                status && (
                                  <Etiqueta solida tom={status.tom} className="shrink-0">
                                    {status.label}
                                  </Etiqueta>
                                )
                              )}
                            </div>

                            {/* Linha de metadados */}
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              {item.created_at && (
                                <span>
                                  {format(
                                    new Date(item.created_at),
                                    "dd/MM/yy",
                                    { locale: ptBR },
                                  )}
                                </span>
                              )}
                              {rotulosServico(item.service_type).length > 0 && (
                                <span className="truncate">
                                  {rotulosServico(item.service_type).join(", ")}
                                </span>
                              )}
                              {/* Cobrança de hóspede: último dia do prazo do Airbnb (check-out + 14). */}
                              {group.id === "cobranca_hospede" && !item.guest_charge_dismissed_at && (
                                <Etiqueta tom={prazoHospede(item.guest_checkout_date).tom} ponto className="shrink-0">
                                  {prazoHospede(item.guest_checkout_date).texto}
                                </Etiqueta>
                              )}
                            </div>

                            {/* Quadro: Em Progresso / Stand-by / Infiltração — só manutenção aberta */}
                            {/* Responsável pelo custo: sem ele o item fica "Em espera" e o proprietário não vê */}
                            {!isCharge && onUpdateItem && !emDebate && (
                              <div className="flex items-center gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
                                <span className="text-[10px] text-muted-foreground">Responsável</span>
                                <Select
                                  value={item.cost_responsible || "pending"}
                                  onValueChange={(v) => onUpdateItem(item.id, "cost_responsible", v, false)}
                                >
                                  <SelectTrigger
                                    className="h-7 px-2 py-0 border-0 bg-transparent hover:bg-muted/60 text-xs w-auto gap-1"
                                    aria-label="Responsável pelo custo"
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {COST_RESPONSIBLE_OPTIONS.map((opt) => (
                                      <SelectItem key={opt.value} value={opt.value}>
                                        <Etiqueta solida tom={tomDaCor(opt.color)}>{opt.label}</Etiqueta>
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}

                            {!isCharge && onUpdateItem && item.list_status !== "feito" && !emDebate && group.id !== "novos_imoveis" && group.id !== "cobranca_hospede" && (
                              <div
                                className="flex items-center gap-2 mt-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="text-[10px] text-muted-foreground">Quadro</span>
                                <Select
                                  value={deriveBoard(item)}
                                  onValueChange={(v) => onUpdateItem(item.id, "board", v, false)}
                                >
                                  <SelectTrigger
                                    className="h-7 px-2 py-0 border-0 bg-transparent hover:bg-muted/60 text-xs w-auto gap-1"
                                    aria-label="Quadro"
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {BOARD_OPTIONS.map((opt) => (
                                      <SelectItem key={opt.value} value={opt.value}>
                                        <Etiqueta solida tom={tomDaCor(opt.color)}>
                                          {opt.label}
                                        </Etiqueta>
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                {item.on_hold && hasInfiltracao(item.service_type) && (
                                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                    Stand-by
                                  </Badge>
                                )}
                              </div>
                            )}

                            {/* Valores editáveis */}
                            {onUpdateItem && (
                              <div
                                className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <InlineCurrency
                                  label="Valor"
                                  value={item.amount_cents || 0}
                                  onSave={(cents) =>
                                    onUpdateItem(
                                      item.id,
                                      "amount_cents",
                                      cents,
                                      isCharge,
                                    )
                                  }
                                />
                                <InlineCurrency
                                  label="Aporte"
                                  value={item.management_contribution_cents || 0}
                                  onSave={(cents) =>
                                    onUpdateItem(
                                      item.id,
                                      "management_contribution_cents",
                                      cents,
                                      isCharge,
                                    )
                                  }
                                />
                              </div>
                            )}

                            {/* Ações rápidas */}
                            <div
                              className="flex flex-wrap items-center justify-end gap-1 mt-2 -mb-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="relative h-8 w-8 flex items-center justify-center rounded-full hover:bg-muted active:scale-95 transition-all"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenAttachments(item, isCharge);
                                }}
                                aria-label="Ver anexos"
                                title="Ver anexos"
                              >
                                <Paperclip className="h-4 w-4 text-muted-foreground" />
                                {(item.attachments_count ?? 0) > 0 && (
                                  <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-primary text-primary-foreground text-[9px] font-semibold flex items-center justify-center">
                                    {item.attachments_count}
                                  </span>
                                )}
                              </button>
                              {onDownloadAttachments && (item.attachments_count ?? 0) > 0 && (
                                <button
                                  type="button"
                                  className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-muted active:scale-95 transition-all"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDownloadAttachments(item);
                                  }}
                                  disabled={downloadingIds?.has(item.id)}
                                  aria-label="Baixar todos os anexos (.zip)"
                                  title="Baixar todos os anexos (.zip)"
                                >
                                  {downloadingIds?.has(item.id) ? (
                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                  ) : (
                                    <Download className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </button>
                              )}
                              <QuickAttachUploader
                                itemId={item.id}
                                isCharge={isCharge}
                                onSuccess={onAttachmentAdded}
                              />
                              <button
                                type="button"
                                className="relative h-8 w-8 flex items-center justify-center rounded-full hover:bg-muted active:scale-95 transition-all"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenChat(item, isCharge);
                                }}
                                aria-label="Abrir conversa"
                                title="Abrir conversa"
                              >
                                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                                {unread > 0 && (
                                  <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[9px] font-semibold flex items-center justify-center">
                                    {unread > 9 ? "9+" : unread}
                                  </span>
                                )}
                              </button>
                              {onCobrada && group.id === "cobranca_hospede" && !item.guest_charge_dismissed_at && (
                                <button
                                  type="button"
                                  className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-success/10 hover:text-success text-muted-foreground active:scale-95 transition-all"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onCobrada(item);
                                  }}
                                  aria-label="Marcar como cobrada"
                                  title="Cobrada: o hóspede já foi cobrado"
                                >
                                  <CheckCheck className="h-4 w-4" />
                                </button>
                              )}
                              {onDebater && item.list_status !== "feito" && ["em_progresso", "novos_imoveis", "infiltracao", "stand_by", "cobranca_hospede"].includes(group.id) && (
                                <button
                                  type="button"
                                  className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-secondary/10 hover:text-secondary text-muted-foreground active:scale-95 transition-all"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDebater(item);
                                  }}
                                  aria-label="Debater com o proprietário"
                                  title="Debater com o proprietário"
                                >
                                  <MessagesSquare className="h-4 w-4" />
                                </button>
                              )}
                              {onVoltarManutencao && group.id === "em_debate" && (
                                <button
                                  type="button"
                                  className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-success/10 hover:text-success text-muted-foreground active:scale-95 transition-all"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onVoltarManutencao(item);
                                  }}
                                  aria-label="Voltar para manutenção"
                                  title="Voltar para manutenção"
                                >
                                  <Undo2 className="h-4 w-4" />
                                </button>
                              )}
                              {(group.id === "concluidas" || (group.id === "novos_imoveis" && item.list_status === "feito")) && (
                                <WhatsappAcaoLinha
                                  modo="switch"
                                  variante="card"
                                  owner={item.owner}
                                  onAtualizado={() => onWhatsappAtualizado?.()}
                                />
                              )}
                              {isCharge && group.id === "cobrancas_vencidas" && (
                                <WhatsappAcaoLinha
                                  modo="atraso"
                                  variante="card"
                                  owner={item.owner}
                                  whatsappStatus={item.whatsapp_lembrete_status}
                                  whatsappEnviadoEm={item.whatsapp_lembrete_enviado_em}
                                  lembretesEnviados={item.whatsapp_lembretes_enviados}
                                  onAtualizado={() => onWhatsappAtualizado?.()}
                                />
                              )}
                              {isCharge && group.id !== "cobrancas_vencidas" && (
                                <WhatsappAcaoLinha
                                  modo="reenviar"
                                  variante="card"
                                  owner={item.owner}
                                  cobrancaId={item.id}
                                  whatsappStatus={item.whatsapp_status}
                                  whatsappEnviadoEm={item.whatsapp_enviado_em}
                                  onAtualizado={() => onWhatsappAtualizado?.()}
                                />
                              )}
                              {onComprar && !isCharge && (
                                <button
                                  type="button"
                                  className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-primary/10 hover:text-primary text-muted-foreground active:scale-95 transition-all"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onComprar(item);
                                  }}
                                  aria-label="Adicionar compra"
                                  title="Adicionar compra"
                                >
                                  <ShoppingCart className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-primary/10 hover:text-primary text-muted-foreground active:scale-95 transition-all"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEdit(item, isCharge);
                                }}
                                aria-label="Editar"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              {/* Custo de hóspede já feito não sai pelo arquivo: a saída é "Cobrada". */}
                              {onArchive && !(group.id === "cobranca_hospede" && item.list_status === "feito") && (
                                <button
                                  type="button"
                                  className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-muted hover:text-foreground text-muted-foreground active:scale-95 transition-all"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onArchive(item, isCharge);
                                  }}
                                  aria-label="Arquivar"
                                  title="Arquivar"
                                >
                                  <Archive className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-destructive/10 hover:text-destructive text-muted-foreground active:scale-95 transition-all"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDelete(item, isCharge);
                                }}
                                aria-label="Excluir"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </Card>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
      <MobileBottomNav />
    </div>
  );
}
