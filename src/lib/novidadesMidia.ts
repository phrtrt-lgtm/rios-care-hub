import { supabase } from "@/integrations/supabase/client";
import { BUCKET_NOVIDADES, type MidiaNovidade } from "@/lib/novidades";
import { assinarCaminhos } from "@/lib/novidadesEnderecos";

/**
 * Preparo e envio das fotos e vídeos de uma novidade.
 *
 * Foto: sempre vira JPEG de até 1920 px (o WhatsApp e o e-mail não aceitam
 * WebP na capa) e ganha uma miniatura de 640 px para o mosaico e para a cena
 * 3D. Vídeo: sobe como veio (o navegador não comprime) e ganha um quadro de
 * capa e a miniatura dele, tirados aqui mesmo.
 *
 * O bucket é privado: depois de enviar, os arquivos novos já são assinados,
 * para aparecerem no editor na hora.
 */

export const MAX_MIDIAS = 12;
export const LIMITE_VIDEO_MB = 200;
/** Acima disso o vídeo demora a carregar no celular do proprietário: a tela avisa. */
export const VIDEO_PESADO_MB = 60;
export const TIPOS_ACEITOS = "image/jpeg,image/png,image/webp,image/heic,video/mp4,video/webm,video/quicktime";

const LADO_FOTO = 1920;
const LADO_CAPA_VIDEO = 1280;
const LADO_MINIATURA = 640;

export const ehVideo = (arquivo: File) => arquivo.type.startsWith("video/") || /\.(mp4|mov|webm|m4v)$/i.test(arquivo.name);

interface Jpeg {
  blob: Blob;
  largura: number;
  altura: number;
}

function paraJpeg(fonte: CanvasImageSource, largura: number, altura: number, ladoMaximo: number, qualidade: number): Promise<Jpeg> {
  const escala = Math.min(1, ladoMaximo / Math.max(largura, altura));
  const l = Math.max(1, Math.round(largura * escala));
  const a = Math.max(1, Math.round(altura * escala));
  const tela = document.createElement("canvas");
  tela.width = l;
  tela.height = a;
  const contexto = tela.getContext("2d");
  if (!contexto) return Promise.reject(new Error("Este navegador não conseguiu preparar a imagem."));
  contexto.drawImage(fonte, 0, 0, l, a);
  return new Promise((ok, falha) =>
    tela.toBlob((blob) => (blob ? ok({ blob, largura: l, altura: a }) : falha(new Error("Não deu para preparar a imagem."))), "image/jpeg", qualidade),
  );
}

function esperar(alvo: HTMLElement, evento: string, limite: number): Promise<void> {
  return new Promise((ok, falha) => {
    const relogio = window.setTimeout(() => {
      limpar();
      falha(new Error("tempo"));
    }, limite);
    const aoOcorrer = () => {
      limpar();
      ok();
    };
    const aoFalhar = () => {
      limpar();
      falha(new Error("erro"));
    };
    function limpar() {
      window.clearTimeout(relogio);
      alvo.removeEventListener(evento, aoOcorrer);
      alvo.removeEventListener("error", aoFalhar);
    }
    alvo.addEventListener(evento, aoOcorrer, { once: true });
    alvo.addEventListener("error", aoFalhar, { once: true });
  });
}

async function prepararFoto(arquivo: File): Promise<{ principal: Jpeg; miniatura: Jpeg }> {
  const endereco = URL.createObjectURL(arquivo);
  try {
    const imagem = new Image();
    imagem.decoding = "async";
    imagem.src = endereco;
    try {
      await esperar(imagem, "load", 20_000);
    } catch {
      throw new Error("Este navegador não conseguiu abrir a foto. Tente em JPG ou PNG.");
    }
    const principal = await paraJpeg(imagem, imagem.naturalWidth, imagem.naturalHeight, LADO_FOTO, 0.84);
    const miniatura = await paraJpeg(imagem, imagem.naturalWidth, imagem.naturalHeight, LADO_MINIATURA, 0.76);
    return { principal, miniatura };
  } finally {
    URL.revokeObjectURL(endereco);
  }
}

async function prepararVideo(arquivo: File): Promise<{ largura: number; altura: number; duracao: number; capa: Jpeg; miniatura: Jpeg }> {
  const endereco = URL.createObjectURL(arquivo);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  try {
    video.src = endereco;
    await esperar(video, "loadedmetadata", 20_000);
    if (!video.videoWidth || !video.videoHeight) throw new Error("sem imagem");
    const duracao = Number.isFinite(video.duration) ? video.duration : 0;
    // um pouco depois do começo: o primeiro quadro costuma ser preto
    video.currentTime = Math.min(Math.max(0.1, duracao * 0.12), 2.5);
    await esperar(video, "seeked", 20_000);
    const capa = await paraJpeg(video, video.videoWidth, video.videoHeight, LADO_CAPA_VIDEO, 0.82);
    const miniatura = await paraJpeg(video, video.videoWidth, video.videoHeight, LADO_MINIATURA, 0.76);
    return { largura: video.videoWidth, altura: video.videoHeight, duracao, capa, miniatura };
  } catch {
    throw new Error(
      "Este navegador não conseguiu ler o vídeo. Prefira MP4 (H.264): o .mov do iPhone não toca em todo aparelho.",
    );
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(endereco);
  }
}

function erroDoStorage(xhr: XMLHttpRequest): string {
  let texto = "";
  try {
    const corpo = JSON.parse(xhr.responseText);
    texto = String(corpo?.message ?? corpo?.error ?? "");
  } catch {
    /* resposta sem JSON */
  }
  if (xhr.status === 413 || /maximum allowed size|too large/i.test(texto)) return "O arquivo passou do tamanho que o servidor aceita.";
  if (xhr.status === 415 || /mime type/i.test(texto)) return "Este tipo de arquivo não é aceito. Use JPG, PNG, MP4, MOV ou WebM.";
  if (xhr.status === 401 || xhr.status === 403 || /row-level security|unauthorized/i.test(texto)) return "Sua conta não pode enviar arquivos das novidades.";
  return texto || `O servidor recusou o arquivo (${xhr.status}).`;
}

/** Envia um arquivo ao bucket, com o andamento (0 a 1). */
export async function enviarArquivo(caminho: string, blob: Blob, tipo: string, aoAndar?: (fracao: number) => void): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sessão expirada. Entre de novo.");
  const base = import.meta.env.VITE_SUPABASE_URL as string;
  const chave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
  const destino = `${base}/storage/v1/object/${BUCKET_NOVIDADES}/${caminho.split("/").map(encodeURIComponent).join("/")}`;
  await new Promise<void>((ok, falha) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", destino);
    xhr.setRequestHeader("authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", chave);
    xhr.setRequestHeader("x-upsert", "false");
    // o caminho nunca é reaproveitado: pode ficar guardado no aparelho de quem vê
    xhr.setRequestHeader("cache-control", "max-age=31536000");
    xhr.setRequestHeader("content-type", tipo);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) aoAndar?.(e.loaded / e.total);
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? ok() : falha(new Error(erroDoStorage(xhr))));
    xhr.onerror = () => falha(new Error("A conexão caiu durante o envio. Tente de novo."));
    xhr.send(blob);
  });
}

const sufixo = () => (crypto.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/[^a-z0-9]/gi, "").slice(0, 10);

/**
 * Prepara e envia uma foto ou um vídeo para a pasta da publicação e devolve a
 * mídia pronta para entrar em `novidades.midias`.
 */
export async function enviarMidia(novidadeId: string, arquivo: File, aoAndar?: (fracao: number) => void): Promise<MidiaNovidade> {
  const id = sufixo();
  const base = `${novidadeId}/${id}`;

  if (ehVideo(arquivo)) {
    if (arquivo.size > LIMITE_VIDEO_MB * 1024 * 1024) {
      throw new Error(`O vídeo tem ${(arquivo.size / 1024 / 1024).toFixed(0)} MB. O limite é ${LIMITE_VIDEO_MB} MB.`);
    }
    const preparo = await prepararVideo(arquivo);
    const extensao = arquivo.type === "video/webm" ? "webm" : arquivo.type === "video/quicktime" || /\.mov$/i.test(arquivo.name) ? "mov" : "mp4";
    const tipo = arquivo.type === "video/webm" || arquivo.type === "video/quicktime" ? arquivo.type : extensao === "mov" ? "video/quicktime" : "video/mp4";
    await enviarArquivo(`${base}-capa.jpg`, preparo.capa.blob, "image/jpeg");
    await enviarArquivo(`${base}-p.jpg`, preparo.miniatura.blob, "image/jpeg");
    await enviarArquivo(`${base}.${extensao}`, arquivo, tipo, aoAndar);
    await assinarCaminhos([`${base}-p.jpg`, `${base}-capa.jpg`, `${base}.${extensao}`]);
    return {
      id,
      tipo: "video",
      caminho: `${base}.${extensao}`,
      largura: preparo.largura,
      altura: preparo.altura,
      poster: `${base}-capa.jpg`,
      miniatura: `${base}-p.jpg`,
      duracao: Math.round(preparo.duracao * 10) / 10,
    };
  }

  const preparo = await prepararFoto(arquivo);
  await enviarArquivo(`${base}-p.jpg`, preparo.miniatura.blob, "image/jpeg");
  await enviarArquivo(`${base}.jpg`, preparo.principal.blob, "image/jpeg", aoAndar);
  await assinarCaminhos([`${base}-p.jpg`, `${base}.jpg`]);
  return {
    id,
    tipo: "imagem",
    caminho: `${base}.jpg`,
    largura: preparo.principal.largura,
    altura: preparo.principal.altura,
    miniatura: `${base}-p.jpg`,
  };
}

/** Apaga do bucket os arquivos de uma mídia tirada da publicação. */
export async function apagarMidia(midia: MidiaNovidade): Promise<void> {
  const caminhos = [midia.caminho, midia.miniatura, midia.poster].filter((c): c is string => !!c && !c.startsWith("/") && !/^https?:/.test(c));
  if (caminhos.length > 0) await supabase.storage.from(BUCKET_NOVIDADES).remove(caminhos);
}
