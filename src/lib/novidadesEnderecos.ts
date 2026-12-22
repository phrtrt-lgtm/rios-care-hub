import { supabase } from "@/integrations/supabase/client";

/**
 * Endereços dos arquivos das Novidades.
 *
 * O bucket `novidades` é privado (o workspace do Lovable não deixa criar
 * bucket público), então cada foto e cada vídeo é lido por um endereço
 * assinado. Quem busca as publicações (`useNovidades.ts`) chama
 * `assinarCaminhos` antes de entregar os dados; daí em diante
 * `enderecoGuardado` responde na hora, sem esperar.
 *
 * O endereço assinado muda a cada assinatura, e o navegador guarda a foto
 * pelo endereço. Por isso o que foi assinado fica guardado no aparelho e é
 * reaproveitado até perto de vencer: sem isso, cada visita baixaria tudo de
 * novo e a cena 3D do topo seria refeita. O que fica guardado é da conta que
 * assinou: outra conta no mesmo navegador começa do zero.
 */

export const BUCKET_NOVIDADES = "novidades";

const DIA_MS = 24 * 60 * 60 * 1000;
/** Quanto vale cada endereço assinado. */
const VALIDADE_S = 30 * 24 * 60 * 60;
/** Usada se o servidor recusar a validade longa (é a dos outros anexos do portal). */
const VALIDADE_CURTA_S = 60 * 60;
/** Com menos que isso pela frente, o endereço é assinado de novo. */
const FOLGA_MS = 3 * DIA_MS;
const CHAVE = "rios:novidades-enderecos";
/** Quantos endereços ficam guardados no aparelho (uns 400 bytes cada). */
const MAX_GUARDADOS = 300;
const LOTE = 100;
const ESPERA_MS = 10_000;
/** Arquivo que o servidor não assinou (apagado, ou de publicação que a conta não lê) só é tentado de novo depois disso. */
const NOVA_TENTATIVA_MS = 5 * 60_000;

/** [endereço assinado, quando vence (ms)] */
export type Guardado = readonly [string, number];

/** Caminho dentro do bucket. Endereço completo, `blob:` e arquivo de `public/` não são assinados. */
export const ehCaminhoDoBucket = (caminho: string) => !/^(https?:|blob:|data:)/i.test(caminho) && !caminho.startsWith("/");

/** Os caminhos que precisam de assinatura agora: sem endereço guardado, ou com ele perto de vencer. */
export function faltamAssinar(
  guardados: ReadonlyMap<string, Guardado>,
  caminhos: Iterable<string | null | undefined>,
  agora: number,
  recusados: ReadonlyMap<string, number> = new Map(),
): string[] {
  const faltam = new Set<string>();
  for (const caminho of caminhos) {
    if (!caminho || !ehCaminhoDoBucket(caminho)) continue;
    if ((recusados.get(caminho) ?? 0) > agora) continue;
    const guardado = guardados.get(caminho);
    if (!guardado || guardado[1] - agora < FOLGA_MS) faltam.add(caminho);
  }
  return [...faltam];
}

/** O que vai para o aparelho: primeiro o que a tela pediu por último, até o teto; o que venceu fica de fora. */
export function paraGuardar(
  guardados: ReadonlyMap<string, Guardado>,
  prioridade: Iterable<string>,
  agora: number,
  max: number,
): Array<[string, string, number]> {
  const saida: Array<[string, string, number]> = [];
  const vistos = new Set<string>();
  const incluir = (caminho: string) => {
    if (saida.length >= max || vistos.has(caminho)) return;
    vistos.add(caminho);
    const guardado = guardados.get(caminho);
    if (guardado && guardado[1] > agora) saida.push([caminho, guardado[0], guardado[1]]);
  };
  for (const caminho of prioridade) incluir(caminho);
  for (const caminho of guardados.keys()) incluir(caminho);
  return saida;
}

const guardados = new Map<string, Guardado>();
const recusados = new Map<string, number>();
/** A conta que assinou o que está guardado. */
let dono: string | null = null;
let lido = false;
let versao = 0;
let fila: Promise<void> = Promise.resolve();

function ler() {
  if (lido) return;
  lido = true;
  try {
    const cru = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as { dono?: unknown; itens?: unknown } | null;
    if (!cru || typeof cru.dono !== "string" || !Array.isArray(cru.itens)) return;
    dono = cru.dono;
    const agora = Date.now();
    for (const item of cru.itens) {
      if (!Array.isArray(item)) continue;
      const [caminho, endereco, venceEm] = item as unknown[];
      if (typeof caminho === "string" && typeof endereco === "string" && typeof venceEm === "number" && venceEm > agora) {
        guardados.set(caminho, [endereco, venceEm]);
      }
    }
  } catch {
    /* sem armazenamento, ou conteúdo estragado: começa vazio */
  }
}

function gravar(prioridade: string[]) {
  try {
    if (!dono) return;
    localStorage.setItem(CHAVE, JSON.stringify({ dono, itens: paraGuardar(guardados, prioridade, Date.now(), MAX_GUARDADOS) }));
  } catch {
    /* armazenamento cheio ou bloqueado: vale só nesta visita */
  }
}

/** Outra conta neste navegador não aproveita o que a anterior assinou. */
async function conferirDono() {
  const { data } = await supabase.auth.getSession();
  const atual = data.session?.user.id ?? null;
  if (atual === dono) return;
  if (guardados.size > 0) versao++;
  guardados.clear();
  recusados.clear();
  dono = atual;
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* sem armazenamento */
  }
}

/** Espera a resposta até o limite; depois disso (ou se a rede cair) segue sem ela. */
function comLimite<T>(promessa: PromiseLike<T>, ms: number): Promise<T | null> {
  return new Promise((ok) => {
    const relogio = setTimeout(() => ok(null), ms);
    Promise.resolve(promessa).then(
      (valor) => {
        clearTimeout(relogio);
        ok(valor);
      },
      () => {
        clearTimeout(relogio);
        ok(null);
      },
    );
  });
}

const pedirAssinatura = (lote: string[], validade: number) =>
  comLimite(supabase.storage.from(BUCKET_NOVIDADES).createSignedUrls(lote, validade), ESPERA_MS);

async function assinarAgora(pedidos: string[]): Promise<void> {
  ler();
  await conferirDono();
  const agora = Date.now();
  const faltam = faltamAssinar(guardados, pedidos, agora, recusados);
  if (faltam.length === 0) return;

  let novos = 0;
  for (let i = 0; i < faltam.length; i += LOTE) {
    const lote = faltam.slice(i, i + LOTE);
    let validade = VALIDADE_S;
    let resposta = await pedirAssinatura(lote, validade);
    if (resposta?.error) {
      validade = VALIDADE_CURTA_S;
      resposta = await pedirAssinatura(lote, validade);
    }
    if (!resposta || resposta.error) {
      console.warn("[novidades] não foi possível assinar os arquivos:", resposta?.error?.message ?? "sem resposta do servidor");
      continue;
    }
    const venceEm = Date.now() + validade * 1000;
    for (const item of resposta.data ?? []) {
      if (!item.path) continue;
      if (item.signedUrl) {
        guardados.set(item.path, [item.signedUrl, venceEm]);
        recusados.delete(item.path);
        novos++;
      } else {
        recusados.set(item.path, agora + NOVA_TENTATIVA_MS);
      }
    }
  }
  if (novos > 0) {
    versao++;
    gravar(pedidos);
  }
}

/**
 * Deixa pronto o endereço de cada arquivo pedido. Só vai ao servidor pelo que
 * ainda não está guardado, em um pedido por lote. Nunca falha: o arquivo que
 * não foi assinado fica sem endereço e a tela mostra o espaço vazio.
 */
export function assinarCaminhos(caminhos: Iterable<string | null | undefined>): Promise<void> {
  const pedidos = [...caminhos].filter((c): c is string => !!c && ehCaminhoDoBucket(c));
  if (pedidos.length === 0) return Promise.resolve();
  // um pedido por vez: duas telas pedindo os mesmos arquivos não assinam duas vezes
  fila = fila.then(() => assinarAgora(pedidos)).catch(() => undefined);
  return fila;
}

/** O endereço assinado de um caminho já preparado por `assinarCaminhos`; sem ele, `null`. */
export function enderecoGuardado(caminho: string): string | null {
  ler();
  const guardado = guardados.get(caminho);
  return guardado && guardado[1] > Date.now() ? guardado[0] : null;
}

/** Sobe toda vez que algum endereço muda. Vai junto dos dados para a tela redesenhar com os novos. */
export const versaoDosEnderecos = () => versao;
