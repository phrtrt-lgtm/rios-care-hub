import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, Bell, Newspaper, PenSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionSkeleton } from "@/components/ui/section-skeleton";
import { AbaPilula, BarraFiltros, CabecalhoPagina, PaginaInterna } from "@/components/painel/PaginaInterna";
import { CATEGORIAS, ORDEM_CATEGORIAS, type CategoriaNovidade, type Novidade, type PreferenciasDeAviso } from "@/lib/novidades";
import { CartaoNovidade, LinhaNovidade } from "./CartaoNovidade";
import { HeroNovidades } from "./HeroNovidades";
import { CartaoAvisos, DialogoAvisos } from "./PreferenciasAvisos";

/**
 * A tela das Novidades, sem saber de onde vêm os dados: `src/pages/Novidades.tsx`
 * busca tudo e entrega aqui.
 *
 * Sem `idDaRota` é o feed, com o mar das publicações no topo. Com ele é a
 * página de leitura de uma só (para onde o e-mail, o WhatsApp e a notificação
 * levam).
 */
export interface TelaNovidadesProps {
  idDaRota?: string;
  carregando: boolean;
  /** Texto do erro ao carregar; `null` quando deu certo */
  erro: string | null;
  onTentarDeNovo: () => void;
  posts: Novidade[];
  naoLidas: number;
  preferencias: PreferenciasDeAviso;
  /** Proprietário: vê a escolha de avisos e o "Falar com a RIOS" */
  proprietario: boolean;
  /** Admin ou atendimento: vê o botão de publicar */
  editor: boolean;
  /** Primeiro nome de quem está vendo */
  nome: string;
  contatos: { email?: string | null; telefone?: string | null };
  avisosAbertos: boolean;
  onAvisos: (abertos: boolean) => void;
  onCurtir: (id: string, curtir: boolean) => void;
  onVista: (id: string) => void;
}

export function TelaNovidades({
  idDaRota,
  carregando,
  erro,
  onTentarDeNovo,
  posts,
  naoLidas,
  preferencias,
  proprietario,
  editor,
  nome,
  contatos,
  avisosAbertos,
  onAvisos,
  onCurtir,
  onVista,
}: TelaNovidadesProps) {
  const navigate = useNavigate();
  const reduzido = !!useReducedMotion();
  const [categoria, setCategoria] = useState<CategoriaNovidade | "todas">("todas");
  const [destaque, setDestaque] = useState<string | null>(null);

  useEffect(() => {
    if (!destaque) return;
    const relogio = window.setTimeout(() => setDestaque(null), 2600);
    return () => window.clearTimeout(relogio);
  }, [destaque]);

  // Trocar de notícia na página de leitura começa do topo.
  useEffect(() => {
    if (idDaRota) window.scrollTo({ top: 0 });
  }, [idDaRota]);

  const irAte = useCallback(
    (id: string) => {
      setCategoria("todas");
      setDestaque(id);
      // dois quadros: o filtro pode ter escondido o cartão e ele precisa existir de novo
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() =>
          document.getElementById(`novidade-${id}`)?.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "start" }),
        ),
      );
    },
    [reduzido],
  );

  const conversar = useCallback(
    (n: Novidade) => navigate("/novo-ticket", { state: { tipo: "duvida", assunto: `Sobre a novidade: ${n.titulo}`.slice(0, 140) } }),
    [navigate],
  );

  const contagem = useMemo(() => {
    const mapa = new Map<CategoriaNovidade, number>();
    for (const p of posts) mapa.set(p.categoria, (mapa.get(p.categoria) ?? 0) + 1);
    return mapa;
  }, [posts]);
  const categorias = ORDEM_CATEGORIAS.filter((c) => contagem.has(c));
  const visiveis = categoria === "todas" ? posts : posts.filter((p) => p.categoria === categoria);

  const acoes = (
    <>
      {proprietario && !carregando && !erro && (
        <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground" onClick={() => onAvisos(true)} aria-label="Avisos das novidades">
          <Bell className="h-5 w-5" />
        </Button>
      )}
      {editor && (
        <Button size="sm" onClick={() => navigate("/admin/novidades")}>
          <PenSquare className="mr-1.5 h-4 w-4" />
          Publicar
        </Button>
      )}
    </>
  );

  const cartao = (n: Novidade, opcoes?: { aberta?: boolean; grande?: boolean }) => (
    <CartaoNovidade
      key={n.id}
      novidade={n}
      aberta={opcoes?.aberta}
      grande={opcoes?.grande}
      destaque={destaque === n.id}
      onCurtir={(c) => onCurtir(n.id, c)}
      onVista={() => onVista(n.id)}
      onConversar={proprietario ? () => conversar(n) : undefined}
    />
  );

  const dialogo = proprietario && <DialogoAvisos aberto={avisosAbertos} onFechar={() => onAvisos(false)} preferencias={preferencias} contatos={contatos} />;

  /* ----------------------------- carregando / erro ----------------------------- */
  if (carregando || erro) {
    return (
      <PaginaInterna cabecalho={<CabecalhoPagina titulo="Novidades" icone={<Newspaper />} voltarPara={idDaRota ? "/novidades" : "/"} />} largura={idDaRota ? "media" : "larga"} comNavInferior>
        {erro ? (
          <EmptyState
            icon={<Newspaper className="h-5 w-5" />}
            title="Não deu para carregar as novidades"
            description={erro}
            action={
              <Button variant="outline" onClick={onTentarDeNovo}>
                Tentar de novo
              </Button>
            }
          />
        ) : (
          <>
            {!idDaRota && <div className="h-[26.5rem] animate-pulse rounded-3xl bg-muted lg:h-[30rem]" aria-hidden="true" />}
            <SectionSkeleton rows={4} />
            <SectionSkeleton rows={3} />
          </>
        )}
      </PaginaInterna>
    );
  }

  /* ------------------------------ página de leitura ----------------------------- */
  if (idDaRota) {
    const atual = posts.find((p) => p.id === idDaRota);
    const outras = posts.filter((p) => p.id !== idDaRota).slice(0, 6);
    return (
      <PaginaInterna cabecalho={<CabecalhoPagina titulo="Novidades" subtitulo="RIOS Hospedagens" icone={<Newspaper />} voltarPara="/novidades" acoes={acoes} />} largura="media" comNavInferior>
        {atual ? (
          cartao(atual, { aberta: true, grande: true })
        ) : (
          <EmptyState
            icon={<Newspaper className="h-5 w-5" />}
            title="Esta novidade não está mais disponível"
            description="Ela pode ter sido retirada pela equipe. As outras continuam no feed."
          />
        )}

        {outras.length > 0 && (
          <section className="rounded-2xl border bg-card p-3 shadow-sm sm:p-4">
            <h2 className="px-2 pb-1 text-sm font-semibold text-foreground">Outras novidades</h2>
            <div className="grid gap-1 sm:grid-cols-2">
              {outras.map((n) => (
                <LinhaNovidade key={n.id} novidade={n} onAbrir={() => navigate(`/novidades/${n.id}`)} />
              ))}
            </div>
          </section>
        )}

        <div className="flex justify-center">
          <Button variant="outline" onClick={() => navigate("/novidades")}>
            Ver todas as novidades
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </div>
        {dialogo}
      </PaginaInterna>
    );
  }

  /* ------------------------------------ feed ----------------------------------- */
  const pilulas = categorias.length > 1 && (
    <BarraFiltros role="tablist" aria-label="Filtrar por assunto">
      <AbaPilula ativa={categoria === "todas"} quantidade={posts.length} onClick={() => setCategoria("todas")}>
        Todas
      </AbaPilula>
      {categorias.map((c) => {
        const Icone = CATEGORIAS[c].icone;
        return (
          <AbaPilula key={c} ativa={categoria === c} quantidade={contagem.get(c)} tom={CATEGORIAS[c].tom} onClick={() => setCategoria(c)}>
            <Icone className="h-3.5 w-3.5" aria-hidden="true" />
            {CATEGORIAS[c].rotulo}
          </AbaPilula>
        );
      })}
    </BarraFiltros>
  );

  const canaisLigados = [preferencias.email && "e-mail", preferencias.whatsapp && "WhatsApp"].filter(Boolean).join(" e ");

  return (
    <PaginaInterna
      cabecalho={<CabecalhoPagina titulo="Novidades" subtitulo="RIOS Hospedagens" icone={<Newspaper />} voltarPara="/" acoes={acoes} abaixo={pilulas || undefined} />}
      largura="larga"
      comNavInferior
    >
      {posts.length === 0 ? (
        <EmptyState
          icon={<Newspaper className="h-5 w-5" />}
          title="Ainda não há novidades"
          description={editor ? "Publique a primeira: os proprietários são avisados por e-mail e WhatsApp." : "Quando a RIOS publicar algo, aparece aqui e você é avisado."}
          action={
            editor ? (
              <Button onClick={() => navigate("/admin/novidades?nova=1")}>
                <PenSquare className="mr-1.5 h-4 w-4" />
                Publicar a primeira
              </Button>
            ) : undefined
          }
          className="py-20"
        />
      ) : (
        <>
          <HeroNovidades nome={nome} posts={posts} naoLidas={naoLidas} onEscolher={irAte} />

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
            <div className="min-w-0 space-y-5">
              {visiveis.map((n, i) => cartao(n, { grande: i === 0 }))}

              {proprietario && (
                <p className="px-1 text-center text-xs text-muted-foreground lg:hidden">
                  {canaisLigados ? `Você é avisado de cada novidade por ${canaisLigados}.` : "Você não recebe aviso por fora do portal."}{" "}
                  <button type="button" onClick={() => onAvisos(true)} className="font-semibold text-primary hover:underline">
                    Mudar
                  </button>
                </p>
              )}
            </div>

            <aside className="sticky top-32 hidden space-y-4 lg:block">
              {proprietario && <CartaoAvisos preferencias={preferencias} onMudar={() => onAvisos(true)} />}
              <section className="rounded-2xl border bg-card p-3 shadow-sm">
                <h2 className="px-2 pb-1 text-sm font-semibold text-foreground">Nesta página</h2>
                <div className="space-y-0.5">
                  {posts.slice(0, 7).map((n) => (
                    <LinhaNovidade key={n.id} novidade={n} onAbrir={() => irAte(n.id)} />
                  ))}
                </div>
              </section>
            </aside>
          </div>
        </>
      )}
      {dialogo}
    </PaginaInterna>
  );
}
