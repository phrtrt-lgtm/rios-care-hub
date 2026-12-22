import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { TelaNovidades } from "@/components/novidades/TelaNovidades";
import { useCurtirNovidade, useFeedNovidades, useMarcarLidas } from "@/hooks/useNovidades";
import { primeiroNomeDe } from "@/lib/novidades";

/**
 * Novidades da RIOS: o feed de notícias dos proprietários.
 *
 * `/novidades` é o feed; `/novidades/:id` é a página de leitura de uma só;
 * `?avisos=1` (o link do e-mail) abre a escolha de avisos. Esta página só
 * busca os dados: a tela é `TelaNovidades`.
 */
export default function Novidades() {
  const { id } = useParams<{ id?: string }>();
  const [parametros, setParametros] = useSearchParams();
  const { profile } = useAuth();
  const feed = useFeedNovidades();
  const marcarLida = useMarcarLidas();
  const curtir = useCurtirNovidade();
  const [avisos, setAvisos] = useState(false);

  const proprietario = profile?.role === "owner";
  const posts = useMemo(() => feed.data?.posts ?? [], [feed.data]);

  useEffect(() => {
    if (parametros.get("avisos") !== "1") return;
    if (proprietario) setAvisos(true);
    const resto = new URLSearchParams(parametros);
    resto.delete("avisos");
    setParametros(resto, { replace: true });
  }, [parametros, setParametros, proprietario]);

  return (
    <TelaNovidades
      idDaRota={id}
      carregando={feed.isLoading}
      erro={feed.isError ? (feed.error instanceof Error ? feed.error.message : "Tente de novo em instantes.") : null}
      onTentarDeNovo={() => void feed.refetch()}
      posts={posts}
      naoLidas={feed.data?.naoLidas ?? 0}
      preferencias={feed.data?.preferencias ?? { email: true, whatsapp: true }}
      proprietario={proprietario}
      editor={feed.data?.editor === true}
      nome={primeiroNomeDe(profile?.name)}
      contatos={{ email: profile?.email, telefone: profile?.phone }}
      avisosAbertos={avisos}
      onAvisos={setAvisos}
      onCurtir={(novidadeId, c) => curtir.mutate({ id: novidadeId, curtir: c })}
      onVista={marcarLida}
    />
  );
}
