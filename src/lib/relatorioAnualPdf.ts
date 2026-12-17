import { jsPDF } from "jspdf";
import logo from "@/assets/logo-rios.png";
import { infoCanal, nomeDoMes, reais as reaisTela, reaisCurto as reaisCurtoTela } from "@/lib/resultadosImovel";
import {
  comissoesAplicadas,
  dataCurta,
  notasDoRelatorio,
  ROTULO_SITUACAO,
  ultimoDiaDoAno,
  type AnoCalculado,
  type DadosAnuais,
  type ImovelAnual,
  type Soma,
} from "@/lib/relatorioAnual";

/**
 * PDF do relatório anual, para o contador.
 *
 * Desenhado direto no PDF (texto e traços, sem foto da tela, ao contrário de
 * `report-export-pdf.ts`): dá para buscar, selecionar e copiar os valores, sai
 * nítido na impressão e o arquivo fica pequeno. Só é baixado no clique.
 *
 * Sem nome de hóspede. As fontes padrão do PDF só têm os caracteres do
 * português; nada de travessão, seta ou sinal de menos tipográfico aqui.
 */

type Cor = [number, number, number];
const TINTA: Cor = [20, 51, 72];
const APAGADO: Cor = [98, 113, 124];
const FIO: Cor = [219, 225, 229];
const FUNDO: Cor = [244, 246, 247];
const AZUL: Cor = [25, 62, 88];
const TERRA: Cor = [200, 100, 42];
const TERRA_MEDIA: Cor = [221, 159, 123];
const TERRA_CLARA: Cor = [241, 213, 196];
const BRANCO: Cor = [255, 255, 255];

const MARGEM = 14;
const LARGURA = 210;
const ALTURA = 297;
const UTIL = LARGURA - MARGEM * 2;
const PE = ALTURA - 16;

const limpar = (s: string) => s.replace(/\u00a0|\u202f/g, " ");
const reais = (cents: number) => limpar(reaisTela(cents, 2));
const menos = (cents: number) => (cents > 0 ? `- ${reais(cents)}` : reais(0));
const primeiraMaiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface Coluna {
  titulo: string;
  /** Largura em mm */
  l: number;
  direita?: boolean;
}

/** Página corrente, com a quebra cuidada num lugar só. */
class Folha {
  y = MARGEM;
  constructor(readonly pdf: jsPDF) {}

  fonte(tamanho: number, cor: Cor = TINTA, negrito = false) {
    this.pdf.setFont("helvetica", negrito ? "bold" : "normal");
    this.pdf.setFontSize(tamanho);
    this.pdf.setTextColor(...cor);
    return this;
  }

  texto(t: string, x: number, y: number, direita = false) {
    this.pdf.text(limpar(t), x, y, direita ? { align: "right" } : undefined);
    return this;
  }

  caixa(x: number, y: number, l: number, a: number, cor: Cor, raio = 0) {
    this.pdf.setFillColor(...cor);
    if (raio > 0) this.pdf.roundedRect(x, y, l, a, raio, raio, "F");
    else this.pdf.rect(x, y, l, a, "F");
    return this;
  }

  fio(y: number, cor: Cor = FIO, espessura = 0.2) {
    this.pdf.setDrawColor(...cor);
    this.pdf.setLineWidth(espessura);
    this.pdf.line(MARGEM, y, LARGURA - MARGEM, y);
    return this;
  }

  /** Corta o texto com reticências para caber na largura. */
  caber(t: string, l: number): string {
    let s = limpar(t);
    if (this.pdf.getTextWidth(s) <= l) return s;
    while (s.length > 1 && this.pdf.getTextWidth(`${s}...`) > l) s = s.slice(0, -1);
    return `${s.trimEnd()}...`;
  }

  /** Garante `a` mm livres; devolve true se abriu página nova. */
  reservar(a: number): boolean {
    if (this.y + a <= PE) return false;
    this.pdf.addPage();
    this.y = MARGEM + 4;
    return true;
  }

  titulo(t: string, apoio?: string, espaco = 30) {
    this.reservar(espaco);
    this.fonte(12, TINTA, true).texto(t, MARGEM, this.y + 4);
    this.y += 6;
    if (apoio) {
      this.fonte(8.5, APAGADO).texto(apoio, MARGEM, this.y + 3);
      this.y += 4.5;
    }
    this.y += 3;
  }

  cabecalhoTabela(colunas: Coluna[]) {
    this.caixa(MARGEM, this.y, UTIL, 7, FUNDO);
    this.fonte(7.5, APAGADO, true);
    this.celulas(colunas, colunas.map((c) => c.titulo), 4.6);
    this.y += 7;
  }

  private celulas(colunas: Coluna[], valores: string[], base: number) {
    let x = MARGEM;
    colunas.forEach((c, i) => {
      const t = this.caber(valores[i] ?? "", c.l - 2.5);
      if (c.direita) this.texto(t, x + c.l - 1.5, this.y + base, true);
      else this.texto(t, x + 1.5, this.y + base);
      x += c.l;
    });
  }

  /** Linha de tabela. Se virar a página, repete o cabeçalho. */
  linha(colunas: Coluna[], valores: string[], op: { negrito?: boolean; apagado?: boolean; forte?: boolean; altura?: number } = {}) {
    const a = op.altura ?? 6;
    if (this.reservar(a)) this.cabecalhoTabela(colunas);
    if (op.forte) this.fio(this.y, TINTA, 0.35);
    this.fonte(8, op.apagado ? APAGADO : TINTA, op.negrito);
    this.celulas(colunas, valores, a / 2 + 1.1);
    this.y += a;
    this.fio(this.y);
  }
}

const colunasSoma = (primeira: string, l: number, ultima?: string): Coluna[] => [
  { titulo: primeira, l },
  { titulo: "Reservas", l: 16, direita: true },
  { titulo: "Noites", l: 14, direita: true },
  { titulo: "Diárias", l: 27, direita: true },
  { titulo: "Taxa do canal", l: 27, direita: true },
  { titulo: "Comissão RIOS", l: 27, direita: true },
  { titulo: "Líquido", l: 27, direita: true },
  ...(ultima ? [{ titulo: ultima, l: UTIL - 138 - l }] : []),
];

const valoresDaSoma = (s: Soma) => {
  const semComissao = s.reservas > 0 && s.semComissao === s.reservas;
  return [
    String(s.reservas),
    String(s.noites),
    reais(s.diarias),
    menos(s.taxaCanal),
    semComissao ? "a definir" : menos(s.comissao),
    semComissao ? "a definir" : reais(s.liquido),
  ];
};

async function carregarLogo(): Promise<HTMLImageElement | null> {
  const img = new Image();
  img.src = logo;
  try {
    await img.decode();
    return img;
  } catch {
    return null; // o relatório sai sem o logo, mas sai
  }
}

function desenharTopo(f: Folha, img: HTMLImageElement | null, dados: DadosAnuais, calc: AnoCalculado, imoveis: ImovelAnual[], agora: Date) {
  const { pdf } = f;
  f.caixa(0, 0, LARGURA, 32, AZUL);
  if (img) {
    f.caixa(MARGEM, 9, 38, 14, BRANCO, 2);
    pdf.addImage(img, "PNG", MARGEM + 3, 11.6, 32, 32 * (img.naturalHeight / img.naturalWidth));
  }
  f.fonte(17, BRANCO, true).texto(`Relatório anual ${calc.ano}`, LARGURA - MARGEM, 13, true);
  f.fonte(9, [205, 216, 224]).texto("RIOS Hospedagens · Aluguel por temporada", LARGURA - MARGEM, 18.5, true);
  const posicao = calc.completo
    ? "Ano fechado"
    : calc.emAndamento
      ? `Parcial: posição de ${dataCurta(dados.hoje)}`
      : `Ano encerrado, em fechamento: posição de ${dataCurta(dados.hoje)}`;
  f.fonte(9, BRANCO, true).texto(posicao, LARGURA - MARGEM, 26, true);

  f.y = 39.5;
  const unico = imoveis.length === 1 ? imoveis[0] : null;
  const campos: [string, string][] = [
    ["Titular", (unico ? unico.titular : dados.titular) ?? "Não informado"],
    [unico ? "Imóvel" : "Imóveis", unico ? unico.nome : imoveis.map((i) => i.nome).join(", ")],
  ];
  if (unico?.endereco) campos.push(["Endereço", unico.endereco]);
  campos.push(["Período", `01/01/${calc.ano} a ${ultimoDiaDoAno(calc.ano)}, pela data de check-in`]);
  const comissao = comissoesAplicadas(imoveis);
  if (comissao) campos.push(["Comissão RIOS", `${comissao} sobre as diárias menos a taxa do canal`]);
  campos.push(["Gerado em", `${agora.toLocaleDateString("pt-BR")} às ${agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`]);
  for (const [rotulo, valor] of campos) {
    f.fonte(8.5, APAGADO).texto(rotulo, MARGEM, f.y);
    f.fonte(8.5, TINTA, rotulo === "Titular");
    const linhas = pdf.splitTextToSize(limpar(valor), UTIL - 32) as string[];
    pdf.text(linhas, MARGEM + 32, f.y);
    f.y += 4.6 * linhas.length;
  }
  f.y += 1;
}

function desenharNumeros(f: Folha, calc: AnoCalculado) {
  const temPrevisto = calc.previsto.reservas > 0;
  const a = 24;
  const l = temPrevisto ? (UTIL - 8) / 3 : UTIL;
  f.caixa(MARGEM, f.y, l, a, TERRA, 2.5);
  f.fonte(8, BRANCO).texto(calc.emAndamento ? "Líquido até hoje" : "Líquido do proprietário no ano", MARGEM + 4, f.y + 7);
  f.fonte(15, BRANCO, true).texto(reais(calc.ateHoje.liquido), MARGEM + 4, f.y + 15);
  f.fonte(7.5, BRANCO).texto(`${calc.ateHoje.reservas} reservas, ${calc.ateHoje.noites} noites`, MARGEM + 4, f.y + 21);
  if (temPrevisto) {
    const blocos: [string, number, string][] = [
      ["Reservas a acontecer", calc.previsto.liquido, `${calc.previsto.reservas} confirmadas até ${ultimoDiaDoAno(calc.ano).slice(0, 5)}`],
      ["Ano com o já reservado", calc.total.liquido, `${calc.total.reservas} reservas, ${calc.total.noites} noites`],
    ];
    blocos.forEach(([rotulo, valor, apoio], i) => {
      const x = MARGEM + (l + 4) * (i + 1);
      f.caixa(x, f.y, l, a, FUNDO, 2.5);
      f.fonte(8, APAGADO).texto(rotulo, x + 4, f.y + 7);
      f.fonte(13, TINTA, true).texto(reais(valor), x + 4, f.y + 15);
      f.fonte(7.5, APAGADO).texto(apoio, x + 4, f.y + 21);
    });
  }
  f.y += a + 6;
}

function desenharGrafico(f: Folha, calc: AnoCalculado) {
  f.titulo("Líquido por mês", undefined, 58);
  const a = 31;
  const x0 = MARGEM + 17;
  const l = UTIL - 17;
  const base = f.y + a;
  const maximo = Math.max(1, ...calc.meses.map((m) => m.total.liquido));
  const { pdf } = f;
  for (const fr of [0, 0.5, 1]) {
    const y = base - fr * a;
    pdf.setDrawColor(...FIO);
    pdf.setLineWidth(0.2);
    pdf.line(x0, y, x0 + l, y);
    f.fonte(6.5, APAGADO).texto(limpar(reaisCurtoTela(maximo * fr)), x0 - 2, y + 1, true);
  }
  const faixa = l / 12;
  const barra = faixa * 0.56;
  calc.meses.forEach((m, i) => {
    const cx = x0 + faixa * i + faixa / 2;
    let y = base;
    const partes: [number, Cor][] = [
      [m.fechado.liquido, TERRA],
      [m.realizado.liquido, TERRA_MEDIA],
      [m.previsto.liquido, TERRA_CLARA],
    ];
    for (const [v, cor] of partes) {
      if (v <= 0) continue;
      const h = (v / maximo) * a;
      f.caixa(cx - barra / 2, y - h, barra, h, cor);
      y -= h;
    }
    f.fonte(7, APAGADO);
    pdf.text(primeiraMaiuscula(nomeDoMes(calc.ano, i, false).slice(0, 3)), cx, base + 4.5, { align: "center" });
  });
  f.y = base + 9;
  let x = x0;
  const legenda: [string, Cor, boolean][] = [
    ["Mês fechado", TERRA, calc.fechado.reservas > 0],
    ["Em aberto", TERRA_MEDIA, calc.realizado.reservas > 0],
    ["A acontecer", TERRA_CLARA, calc.previsto.reservas > 0],
  ];
  for (const [rotulo, cor, tem] of legenda) {
    if (!tem) continue;
    f.caixa(x, f.y - 2.2, 2.6, 2.6, cor);
    f.fonte(7.5, APAGADO).texto(rotulo, x + 4, f.y);
    x += pdf.getTextWidth(rotulo) + 11;
  }
  f.y += 8;
}

function tabelaMensal(f: Folha, calc: AnoCalculado) {
  const colunas = colunasSoma("Mês", 24, "Situação");
  f.titulo("Mês a mês", "Cada reserva conta no mês do check-in. Líquido = diárias - taxa do canal - comissão RIOS.", 40);
  f.cabecalhoTabela(colunas);
  for (const m of calc.meses) {
    const nome = primeiraMaiuscula(nomeDoMes(calc.ano, m.mes0, false));
    if (m.situacao === "vazio") {
      f.linha(colunas, [nome, "0", "0", reais(0), reais(0), reais(0), reais(0), ROTULO_SITUACAO.vazio], { apagado: true });
      continue;
    }
    // Mês no meio: o que já aconteceu e o que falta saem em linhas separadas.
    if (m.ateHoje.reservas > 0) {
      f.linha(colunas, [nome, ...valoresDaSoma(m.ateHoje), m.realizado.reservas > 0 ? ROTULO_SITUACAO.aberto : ROTULO_SITUACAO.fechado]);
    }
    if (m.previsto.reservas > 0) {
      f.linha(colunas, [nome, ...valoresDaSoma(m.previsto), ROTULO_SITUACAO.previsto], { apagado: true });
    }
  }
  f.linha(colunas, [calc.emAndamento ? "Até hoje" : "Total", ...valoresDaSoma(calc.ateHoje), ""], { negrito: true, forte: true, altura: 7.4 });
  if (calc.previsto.reservas > 0) {
    f.linha(colunas, ["A acontecer", ...valoresDaSoma(calc.previsto), ""], { apagado: true });
    f.linha(colunas, ["Ano previsto", ...valoresDaSoma(calc.total), ""], { negrito: true, altura: 7.4 });
  }
  f.y += 8;
}

function tabelaPorImovel(f: Folha, calc: AnoCalculado) {
  const colunas = colunasSoma("Imóvel", UTIL - 138);
  f.titulo("Por imóvel", calc.previsto.reservas > 0 ? "Só o que já aconteceu, sem as reservas a acontecer." : undefined, 34);
  f.cabecalhoTabela(colunas);
  for (const { imovel, ateHoje } of calc.porImovel) f.linha(colunas, [imovel.nome, ...valoresDaSoma(ateHoje)]);
  f.linha(colunas, ["Total", ...valoresDaSoma(calc.ateHoje)], { negrito: true, forte: true, altura: 7.4 });
  f.y += 8;
}

function tabelaDeReservas(f: Folha, calc: AnoCalculado, varios: boolean) {
  const colunas: Coluna[] = [
    { titulo: "Check-in", l: 18 },
    { titulo: "Check-out", l: 18 },
    { titulo: "Canal", l: 16 },
    { titulo: "Código", l: 26 },
    { titulo: "Diárias", l: 24, direita: true },
    { titulo: "Taxa do canal", l: 24, direita: true },
    { titulo: "Comissão", l: 23, direita: true },
    { titulo: "Líquido", l: 24, direita: true },
    { titulo: "", l: 9 },
  ];
  f.titulo("Reservas do ano", "Uma linha por reserva. F = mês fechado, A = em aberto, P = a acontecer.", 40);
  const sigla = { fechado: "F", realizado: "A", previsto: "P" } as const;
  for (const { imovel } of calc.porImovel) {
    const linhas = calc.linhas.filter((l) => l.imovelId === imovel.id);
    if (linhas.length === 0) continue;
    if (varios) {
      f.reservar(24);
      f.fonte(9.5, TERRA, true).texto(imovel.nome, MARGEM, f.y + 4);
      f.y += 6.5;
    }
    f.cabecalhoTabela(colunas);
    for (const l of linhas) {
      f.linha(
        colunas,
        [
          dataCurta(l.check_in),
          dataCurta(l.check_out),
          l.canal ? infoCanal(l.canal).rotulo : "",
          l.codigo ?? "",
          reais(l.diarias_cents),
          menos(l.taxa_canal_cents),
          l.comissao_cents == null ? "a definir" : menos(l.comissao_cents),
          l.liquido_cents == null ? "a definir" : reais(l.liquido_cents),
          sigla[l.situacao],
        ],
        { altura: 5.8, apagado: l.situacao === "previsto" },
      );
    }
    f.y += 6;
  }
  f.y += 2;
}

function notas(f: Folha, calc: AnoCalculado, imoveis: ImovelAnual[]) {
  f.titulo("Como ler este relatório", undefined, 30);
  for (const n of notasDoRelatorio(calc, imoveis)) {
    f.fonte(8.5, APAGADO);
    const linhas = f.pdf.splitTextToSize(limpar(n), UTIL - 5) as string[];
    f.reservar(linhas.length * 4 + 1.5);
    f.caixa(MARGEM + 0.5, f.y + 1.6, 1.2, 1.2, TERRA);
    f.fonte(8.5, APAGADO);
    f.pdf.text(linhas, MARGEM + 5, f.y + 3);
    f.y += linhas.length * 4 + 1.5;
  }
}

/** Monta o documento. Separado do download para poder ser conferido sem baixar. */
export async function montarPdfAnual(dados: DadosAnuais, calc: AnoCalculado, imoveis: ImovelAnual[], agora = new Date()): Promise<jsPDF> {
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const nome = imoveis.length === 1 ? imoveis[0].nome : (dados.titular ?? "");
  pdf.setProperties({ title: `Relatório anual ${calc.ano} - ${nome}`, author: "RIOS Hospedagens" });
  const f = new Folha(pdf);

  desenharTopo(f, await carregarLogo(), dados, calc, imoveis, agora);
  desenharNumeros(f, calc);
  desenharGrafico(f, calc);
  tabelaMensal(f, calc);
  if (imoveis.length > 1) tabelaPorImovel(f, calc);
  tabelaDeReservas(f, calc, imoveis.length > 1);
  notas(f, calc, imoveis);

  const paginas = pdf.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    pdf.setPage(p);
    f.fio(ALTURA - 12);
    f.fonte(7.5, APAGADO)
      .texto(f.caber(`Relatório anual ${calc.ano} · ${nome} · posição de ${dataCurta(dados.hoje)}`, UTIL - 30), MARGEM, ALTURA - 7.5)
      .texto(`Página ${p} de ${paginas}`, LARGURA - MARGEM, ALTURA - 7.5, true);
  }
  return pdf;
}

export async function baixarPdfAnual(dados: DadosAnuais, calc: AnoCalculado, imoveis: ImovelAnual[]): Promise<void> {
  const pdf = await montarPdfAnual(dados, calc, imoveis);
  const nome = (imoveis.length === 1 ? imoveis[0].nome : (dados.titular ?? "Proprietario"))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  // A data no nome separa o PDF parcial de hoje do que for baixado depois.
  pdf.save(`Relatorio-Anual-${calc.ano}-${nome}${calc.completo ? "" : `-posicao-${dados.hoje}`}.pdf`);
}
