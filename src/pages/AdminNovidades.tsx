import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Archive, ArchiveRestore, Eye, Heart, Loader2, Mail, MessageCircle, MoreHorizontal, Newspaper, Pencil, Pin, PinOff, Plus, Send, Trash2, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionSkeleton } from "@/components/ui/section-skeleton";
import { AbaPilula, BarraFiltros, CabecalhoPagina, PaginaInterna } from "@/components/painel/PaginaInterna";
import { Etiqueta } from "@/components/painel/Etiqueta";
import { TOM } from "@/components/painel/tons";
import { EditorNovidade } from "@/components/novidades/admin/EditorNovidade";
import { DialogoDestinatarios, DialogoPublicar, PainelEnvios } from "@/components/novidades/admin/DialogosEnvio";
import { CHAVES_NOVIDADES, contarDestinatarios, excluirNovidade, mudarNovidade, useDestinatarios, usePainelNovidades } from "@/hooks/useNovidades";
import { categoriaDe, miniaturaDaCapa, quandoFoi, type NovidadeDaEquipe, type StatusNovidade } from "@/lib/novidades";

/**
 * Novidades, lado da equipe (admin e atendimento): escrever, publicar e
 * acompanhar os avisos. `?nova=1` abre o editor em branco; `?editar=<id>`
 * abre uma publicação.
 */

const ABAS: Array<{ status: StatusNovidade; rotulo: string }> = [
  { status: "publicada", rotulo: "Publicadas" },
  { status: "rascunho", rotulo: "Rascunhos" },
  { status: "arquivada", rotulo: "Arquivadas" },
];

function envioDoCanal(envios: Record<string, number>, canal: "email" | "whatsapp") {
  const de = (s: string) => envios[`${canal}:${s}`] ?? 0;
  return { enviado: de("enviado"), falhou: de("falhou"), pendente: de("pendente") };
}

function ResumoEnvios({ envios }: { envios: Record<string, number> }) {
  const email = envioDoCanal(envios, "email");
  const whatsapp = envioDoCanal(envios, "whatsapp");
  const usou = Object.keys(envios).length > 0;
  if (!usou) return <span className="text-muted-foreground">Sem aviso por e-mail ou WhatsApp</span>;
  const parte = (icone: React.ReactNode, n: typeof email) =>
    n.enviado + n.falhou + n.pendente > 0 && (
      <span className="inline-flex items-center gap-1">
        <span className="text-muted-foreground" aria-hidden="true">
          {icone}
        </span>
        <span className="tabular-nums text-foreground">{n.enviado}</span>
        {n.pendente > 0 && <span className="inline-flex items-center gap-0.5 text-info">+{n.pendente} na fila</span>}
        {n.falhou > 0 && <span className="font-medium text-destructive">{n.falhou} {n.falhou === 1 ? "falhou" : "falharam"}</span>}
      </span>
    );
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-0.5">
      {parte(<Mail className="h-3.5 w-3.5" />, email)}
      {parte(<MessageCircle className="h-3.5 w-3.5" />, whatsapp)}
      {email.pendente + whatsapp.pendente > 0 && <Loader2 className="h-3.5 w-3.5 animate-spin text-info" aria-label="Enviando" />}
    </span>
  );
}

function LinhaPublicacao({
  n,
  proprietarios,
  onEditar,
  onPublicar,
  onAvisos,
  onFixar,
  onMudarStatus,
  onExcluir,
  onVer,
}: {
  n: NovidadeDaEquipe;
  proprietarios: number;
  onEditar: () => void;
  onPublicar: () => void;
  onAvisos: () => void;
  onFixar: () => void;
  onMudarStatus: (s: StatusNovidade) => void;
  onExcluir: () => void;
  onVer: () => void;
}) {
  const categoria = categoriaDe(n.categoria);
  const Icone = categoria.icone;
  const capa = miniaturaDaCapa(n);
  const fotos = n.midias.filter((m) => m.tipo === "imagem").length;
  const videos = n.midias.length - fotos;
  return (
    <li className="flex gap-3 p-3 sm:gap-4 sm:p-4">
      <button
        type="button"
        onClick={onEditar}
        aria-label={`Editar: ${n.titulo}`}
        className={cn("relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-20 sm:w-20", TOM[categoria.tom].caixa)}
      >
        {capa ? <img src={capa} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Icone className="h-6 w-6" aria-hidden="true" />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Etiqueta tom={categoria.tom} icone={<Icone />}>
            {categoria.rotulo}
          </Etiqueta>
          {n.fixada && (
            <Etiqueta tom="neutral" icone={<Pin />}>
              Fixada
            </Etiqueta>
          )}
          <span className="text-xs text-muted-foreground">
            {n.status === "publicada" ? `Publicada ${quandoFoi(n.publicada_em).toLocaleLowerCase("pt-BR")}` : `Salva ${quandoFoi(n.updated_at).toLocaleLowerCase("pt-BR")}`}
            {n.midias.length > 0 && ` · ${[fotos > 0 && `${fotos} ${fotos === 1 ? "foto" : "fotos"}`, videos > 0 && `${videos} ${videos === 1 ? "vídeo" : "vídeos"}`].filter(Boolean).join(" e ")}`}
          </span>
        </div>
        <button type="button" onClick={onEditar} className="mt-1 block max-w-full truncate text-left text-[15px] font-semibold text-foreground hover:text-primary focus-visible:outline-none focus-visible:underline">
          {n.titulo}
        </button>
        {n.status !== "rascunho" && (
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Lida por <span className="tabular-nums text-foreground">{n.leituras}</span> de {proprietarios}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums text-foreground">{n.curtidas}</span>
            </span>
            <ResumoEnvios envios={n.envios} />
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-start gap-1">
        {n.status === "rascunho" && (
          <Button size="sm" onClick={onPublicar} className="hidden sm:inline-flex">
            <Send className="mr-1.5 h-4 w-4" />
            Publicar
          </Button>
        )}
        {n.status === "publicada" && (
          <Button size="sm" variant="outline" onClick={onAvisos} className="hidden sm:inline-flex">
            Avisos
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground" aria-label={`Mais ações: ${n.titulo}`}>
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={onEditar}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
            {n.status === "rascunho" && (
              <DropdownMenuItem onClick={onPublicar}>
                <Send className="mr-2 h-4 w-4" />
                Publicar
              </DropdownMenuItem>
            )}
            {n.status === "publicada" && (
              <>
                <DropdownMenuItem onClick={onAvisos}>
                  <Mail className="mr-2 h-4 w-4" />
                  Avisos enviados
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onVer}>
                  <Eye className="mr-2 h-4 w-4" />
                  Ver no feed
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onFixar}>
                  {n.fixada ? <PinOff className="mr-2 h-4 w-4" /> : <Pin className="mr-2 h-4 w-4" />}
                  {n.fixada ? "Desafixar" : "Fixar no topo"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onMudarStatus("arquivada")}>
                  <Archive className="mr-2 h-4 w-4" />
                  Tirar do feed (arquivar)
                </DropdownMenuItem>
              </>
            )}
            {n.status === "arquivada" && (
              <DropdownMenuItem onClick={() => onMudarStatus("publicada")}>
                <ArchiveRestore className="mr-2 h-4 w-4" />
                Voltar ao feed
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onExcluir} className="text-destructive focus:text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
}

export default function AdminNovidades() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [parametros, setParametros] = useSearchParams();
  const painel = usePainelNovidades();
  const destinatarios = useDestinatarios();
  const contagem = contarDestinatarios(destinatarios.data);
  const [aba, setAba] = useState<StatusNovidade>("publicada");
  const [publicando, setPublicando] = useState<string | null>(null);
  const [acompanhando, setAcompanhando] = useState<string | null>(null);
  const [verDestinatarios, setVerDestinatarios] = useState(false);
  const [excluindo, setExcluindo] = useState<NovidadeDaEquipe | null>(null);
  const [apagando, setApagando] = useState(false);

  const posts = useMemo(() => painel.data?.posts ?? [], [painel.data]);
  const porId = (id: string | null) => (id ? (posts.find((p) => p.id === id) ?? null) : null);
  const idEmEdicao = parametros.get("editar");
  const nova = parametros.get("nova") === "1";
  const emEdicao = porId(idEmEdicao);

  const abrir = (params: Record<string, string>) => setParametros(params);
  const fecharEditor = () => setParametros({}, { replace: true });

  // Com envio em andamento, os números da lista mudam sozinhos.
  const haEnvio = posts.some((p) => Object.entries(p.envios).some(([chave, n]) => chave.endsWith(":pendente") && n > 0));
  useEffect(() => {
    if (!haEnvio) return;
    const relogio = window.setInterval(() => void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.painel }), 5000);
    return () => window.clearInterval(relogio);
  }, [haEnvio, qc]);

  const atualizar = () => {
    void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.painel });
    void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.feed });
    void qc.invalidateQueries({ queryKey: CHAVES_NOVIDADES.naoLidas });
  };

  const mudar = async (n: NovidadeDaEquipe, campos: { fixada?: boolean; status?: StatusNovidade }, aviso: string) => {
    try {
      await mudarNovidade(n.id, campos);
      toast.success(aviso);
      atualizar();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não deu para mudar. Tente de novo.");
    }
  };

  const excluir = async () => {
    if (!excluindo) return;
    setApagando(true);
    try {
      await excluirNovidade(excluindo.id);
      toast.success("Publicação excluída");
      setExcluindo(null);
      atualizar();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não deu para excluir. Tente de novo.");
    } finally {
      setApagando(false);
    }
  };

  const dialogos = (
    <>
      <DialogoPublicar
        novidade={porId(publicando)}
        aberto={!!publicando && !!porId(publicando)}
        onFechar={() => setPublicando(null)}
        onPublicada={(id) => {
          setPublicando(null);
          setAba("publicada");
          setParametros({}, { replace: true });
          setAcompanhando(id);
        }}
        onVerDestinatarios={() => setVerDestinatarios(true)}
      />
      <PainelEnvios
        novidade={porId(acompanhando)}
        aberto={!!acompanhando && !!porId(acompanhando)}
        onFechar={() => setAcompanhando(null)}
        onAvisar={(id) => {
          setAcompanhando(null);
          setPublicando(id);
        }}
      />
      <DialogoDestinatarios aberto={verDestinatarios} onFechar={() => setVerDestinatarios(false)} />
    </>
  );

  /* ---------------------------------- editor --------------------------------- */
  if (nova || (idEmEdicao && emEdicao)) {
    return (
      <>
        <EditorNovidade key={idEmEdicao ?? "nova"} original={nova ? null : emEdicao} onFechar={fecharEditor} onPublicar={setPublicando} />
        {dialogos}
      </>
    );
  }

  /* ---------------------------------- lista ---------------------------------- */
  const daAba = posts.filter((p) => p.status === aba);
  const quantos = (s: StatusNovidade) => posts.filter((p) => p.status === s).length;

  const cabecalho = (
    <CabecalhoPagina
      titulo="Novidades"
      subtitulo="Publicar para os proprietários"
      icone={<Newspaper />}
      voltarPara="/painel"
      acoes={
        <>
          <Button variant="ghost" size="sm" onClick={() => navigate("/novidades")} className="hidden sm:inline-flex">
            <Eye className="mr-1.5 h-4 w-4" />
            Ver o feed
          </Button>
          <Button size="sm" onClick={() => abrir({ nova: "1" })}>
            <Plus className="mr-1.5 h-4 w-4" />
            Nova publicação
          </Button>
        </>
      }
      abaixo={
        <BarraFiltros role="tablist" aria-label="Situação das publicações">
          {ABAS.map((a) => (
            <AbaPilula key={a.status} ativa={aba === a.status} quantidade={painel.data ? quantos(a.status) : undefined} onClick={() => setAba(a.status)}>
              {a.rotulo}
            </AbaPilula>
          ))}
        </BarraFiltros>
      }
    />
  );

  return (
    <PaginaInterna cabecalho={cabecalho} largura="larga" comNavInferior>
      <section className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border bg-card p-4 shadow-sm">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary" aria-hidden="true">
          <Users className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1 basis-56">
          <p className="text-sm font-semibold text-foreground">Cada publicação avisa os proprietários</p>
          <p className="text-xs text-muted-foreground">
            {destinatarios.isLoading
              ? "Contando quem recebe…"
              : destinatarios.isError
                ? "Não deu para contar quem recebe agora."
                : `${contagem.total} proprietários · ${contagem.email} por e-mail · ${contagem.whatsapp} por WhatsApp. Você confirma antes de sair qualquer aviso.`}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setVerDestinatarios(true)}>
          Quem recebe
        </Button>
      </section>

      {painel.isLoading ? (
        <SectionSkeleton rows={4} showHeader={false} />
      ) : painel.isError ? (
        <EmptyState
          icon={<Newspaper className="h-5 w-5" />}
          title="Não deu para carregar as publicações"
          description={painel.error instanceof Error ? painel.error.message : "Tente de novo em instantes."}
          action={
            <Button variant="outline" onClick={() => painel.refetch()}>
              Tentar de novo
            </Button>
          }
        />
      ) : idEmEdicao && !emEdicao ? (
        <EmptyState
          icon={<Newspaper className="h-5 w-5" />}
          title="Esta publicação não existe mais"
          action={
            <Button variant="outline" onClick={fecharEditor}>
              Ver as publicações
            </Button>
          }
        />
      ) : daAba.length === 0 ? (
        <EmptyState
          icon={<Newspaper className="h-5 w-5" />}
          title={aba === "publicada" ? "Nada publicado ainda" : aba === "rascunho" ? "Nenhum rascunho" : "Nada arquivado"}
          description={
            aba === "publicada"
              ? "Escreva a primeira novidade: texto, fotos e vídeos. Os proprietários são avisados por e-mail e WhatsApp."
              : aba === "rascunho"
                ? "Rascunho é a publicação salva sem avisar ninguém."
                : "Publicação arquivada sai do feed e continua guardada aqui."
          }
          action={
            aba !== "arquivada" ? (
              <Button onClick={() => abrir({ nova: "1" })}>
                <Plus className="mr-1.5 h-4 w-4" />
                Nova publicação
              </Button>
            ) : undefined
          }
          className="py-16"
        />
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-sm">
          {daAba.map((n) => (
            <LinhaPublicacao
              key={n.id}
              n={n}
              proprietarios={painel.data?.proprietarios ?? 0}
              onEditar={() => abrir({ editar: n.id })}
              onPublicar={() => setPublicando(n.id)}
              onAvisos={() => setAcompanhando(n.id)}
              onFixar={() => void mudar(n, { fixada: !n.fixada }, n.fixada ? "Desafixada" : "Fixada no topo do feed")}
              onMudarStatus={(s) => void mudar(n, { status: s }, s === "arquivada" ? "Saiu do feed e foi para o arquivo" : "Voltou ao feed, sem novo aviso")}
              onExcluir={() => setExcluindo(n)}
              onVer={() => navigate(`/novidades/${n.id}`)}
            />
          ))}
        </ul>
      )}

      <ConfirmationDialog
        open={!!excluindo}
        onOpenChange={(a) => !a && setExcluindo(null)}
        title="Excluir a publicação?"
        description={
          excluindo?.status === "publicada"
            ? `"${excluindo.titulo}" sai do feed e as fotos e vídeos dela são apagados. Não dá para desfazer. Para só tirar do feed, use arquivar.`
            : `"${excluindo?.titulo ?? ""}" e as fotos e vídeos dela são apagados. Não dá para desfazer.`
        }
        confirmLabel="Excluir"
        variant="destructive"
        loading={apagando}
        onConfirm={excluir}
      />
      {dialogos}
    </PaginaInterna>
  );
}
