import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  Shape,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  type Material,
  type Object3D,
  type Texture,
} from "three";
import { aproximar, controlarGiro, corDoTema, criarPalco, observarTema, posicionarCamera } from "@/components/resultados/cena3d/palco";

/**
 * O mar das novidades: cada publicação recente é um barquinho, e a vela é a
 * foto de capa dela. O mar se mexe, os barcos sobem e descem com as ondas,
 * arrastar gira a vista e tocar num barco escolhe a publicação.
 *
 * three.js puro, em cima do palco das peças 3D dos resultados (só desenha à
 * vista, devolve o contexto ao sair). Com "reduzir movimento" fica uma pose
 * parada, que ainda gira com o dedo.
 */

export interface BarcoDoMar {
  id: string;
  /** Miniatura da capa; sem ela a vela é um cartão na cor da categoria */
  imagem: string | null;
  /** Token de cor da categoria ("--primary") */
  token: string;
  nova: boolean;
}

export interface OpcoesMar {
  reduzido: boolean;
  aoEscolher: (id: string) => void;
  /** O mouse passou sobre um barco (ou saiu) */
  aoPassar?: (id: string | null) => void;
  /** A cada quadro: o ponto acima do mastro de cada barco, em pixels da caixa */
  aoPosicionar?: (id: string, x: number, y: number, visivel: boolean) => void;
  /**
   * Faixa da largura da caixa (0 a 1) em que os barcos navegam. O resto fica
   * livre para o que está por cima da cena: o título à esquerda, o Paulo à direita.
   */
  faixa?: [number, number];
  /** Onde fica o sol (ou a lua), em fração da largura da caixa; sem isto, no começo da faixa dos barcos */
  astroEm?: number;
}

export interface CenaMar {
  /** O barco dá um pulo (a pessoa escolheu a publicação por outro caminho) */
  saltar(id: string): void;
  destruir(): void;
}

// Câmera: olha um pouco de cima, a 4 de altura. Com estes números o horizonte
// fica a um quarto do topo da caixa e as três fileiras de barcos não se tapam:
// a vela de quem está atrás aparece acima da vela de quem está na frente.
const FOV = 22;
const DISTANCIA = 20;
const PITCH = 0.1;
const ALVO = new Vector3(0, 2, 0);
const TANGENTE = Math.tan((FOV * Math.PI) / 360);
const ALTURA_DA_CAMERA = ALVO.y + DISTANCIA * Math.sin(PITCH);
const Z_DA_CAMERA = ALVO.z + DISTANCIA * Math.cos(PITCH);

const Z_PERTO = 15;
/** Até aqui a malha é fina (é onde os barcos navegam); depois vai abrindo até o horizonte */
const Z_FINO = -16;
const Z_LONGE = -150;
const COLUNAS = 56;
const PROPORCAO_VELA = 1.5 / 1.1;
/** Faixa mais estreita que isto (largura ÷ altura da caixa) só comporta a fileira da frente */
const RAZAO_PARA_CINCO = 0.86;

interface Lugar {
  /** posição dentro da faixa (0 a 1) */
  u: number;
  /** profundidade */
  z: number;
  /** tamanho: quem está longe é maior, para a foto da vela continuar legível */
  e: number;
  rumo: number;
}

// A publicação mais nova vai na frente, no meio; as duas seguintes ao lado
// dela, um pouco atrás; as outras duas no fundo, nos vãos.
const LUGARES: Lugar[] = [
  { u: 0.5, z: 4.2, e: 1.1, rumo: -0.12 },
  { u: 0.11, z: -1.5, e: 1.05, rumo: 0.16 },
  { u: 0.89, z: -2.2, e: 1.05, rumo: -0.2 },
  { u: 0.27, z: -10, e: 1.2, rumo: 0.1 },
  { u: 0.73, z: -11, e: 1.2, rumo: -0.14 },
];
const DOIS_LUGARES: Lugar[] = [
  { u: 0.3, z: 4.2, e: 1.1, rumo: 0.12 },
  { u: 0.74, z: -2, e: 1.1, rumo: -0.16 },
];

function altura(x: number, z: number, t: number): number {
  return 0.15 * Math.sin(x * 0.5 + t * 0.8) + 0.1 * Math.sin(z * 0.75 + x * 0.18 + t * 1.15) + 0.045 * Math.sin((x - z) * 1.35 - t * 1.6);
}

const suave = (t: number) => t * t * (3 - 2 * t);
const chegada = (t: number) => 1 - Math.pow(1 - t, 3);
const limitar = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

function criarCasco(): BufferGeometry {
  const perfil = new Shape();
  perfil.moveTo(-0.98, 0.44);
  perfil.lineTo(1.14, 0.44);
  perfil.lineTo(0.74, 0);
  perfil.lineTo(-0.72, 0);
  perfil.closePath();
  const casco = new ExtrudeGeometry(perfil, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1, curveSegments: 1 });
  casco.translate(0, 0, -0.3);
  const p = casco.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.12) p.setZ(i, p.getZ(i) * 0.5); // afina o fundo
  casco.computeVertexNormals();
  return casco;
}

/** Vela levemente enfunada na direção de quem olha. */
function criarVela(largura: number, alto: number, z: number): BufferGeometry {
  const vela = new PlaneGeometry(largura, alto, 10, 1);
  const p = vela.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, z + 0.14 * Math.sin(Math.PI * (p.getX(i) / largura + 0.5)));
  vela.translate(0.03, 1.66, 0);
  return vela;
}

/** Vela de quem não tem foto: um cartão na cor da categoria, com "linhas de texto". */
function texturaDeCartao(cor: Color): CanvasTexture {
  const tela = document.createElement("canvas");
  tela.width = 300;
  tela.height = 220;
  const c = tela.getContext("2d");
  if (c) {
    c.fillStyle = `#${cor.getHexString()}`;
    c.fillRect(0, 0, 300, 220);
    c.fillStyle = "rgba(255,255,255,0.92)";
    const barras: Array<[number, number, number, number]> = [
      [34, 48, 150, 22],
      [34, 96, 232, 13],
      [34, 124, 210, 13],
      [34, 152, 128, 13],
    ];
    for (const [x, y, l, a] of barras) {
      c.beginPath();
      if (typeof c.roundRect === "function") c.roundRect(x, y, l, a, a / 2);
      else c.rect(x, y, l, a);
      c.fill();
    }
  }
  const textura = new CanvasTexture(tela);
  textura.colorSpace = SRGBColorSpace;
  return textura;
}

function texturaDeBrilho(): CanvasTexture {
  const tela = document.createElement("canvas");
  tela.width = tela.height = 128;
  const c = tela.getContext("2d");
  if (c) {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,0.85)");
    g.addColorStop(0.35, "rgba(255,255,255,0.25)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }
  return new CanvasTexture(tela);
}

/** Corta a foto no centro para caber na vela, sem esticar. */
function enquadrarFoto(textura: Texture) {
  const imagem = textura.image as { width: number; height: number } | undefined;
  if (!imagem?.width || !imagem.height) return;
  const r = imagem.width / imagem.height;
  if (r > PROPORCAO_VELA) {
    textura.repeat.set(PROPORCAO_VELA / r, 1);
    textura.offset.set((1 - PROPORCAO_VELA / r) / 2, 0);
  } else {
    textura.repeat.set(1, r / PROPORCAO_VELA);
    textura.offset.set(0, (1 - r / PROPORCAO_VELA) / 2);
  }
}

interface Barco {
  id: string;
  grupo: Group;
  alvoDoToque: Mesh;
  vela: MeshBasicMaterial;
  flamula: Mesh | null;
  x: number;
  z: number;
  e: number;
  rumo: number;
  fase: number;
  salto: number;
  realce: number;
  visivel: boolean;
}

export function criarMar(caixa: HTMLElement, lista: BarcoDoMar[], o: OpcoesMar): CenaMar | null {
  let giro: ReturnType<typeof controlarGiro> | null = null;
  let inicio: number | null = null;
  let apareceu = false;
  // o palco mede a caixa (e pode avisar que apareceu) antes de a cena existir
  let pronto = false;
  let destruido = false;
  let sobre: string | null = null;

  const palco = criarPalco(caixa, {
    fov: FOV,
    aoQuadro,
    depoisDoQuadro: posicionarRotulos,
    aoRedimensionar: () => {
      if (pronto) arrumar();
    },
    aoAparecer: () => {
      apareceu = true;
    },
  });
  if (!palco) return null;
  const { cena, camera, tela } = palco;

  /* ------------------------------- céu ------------------------------- */
  const corTopo = new Color();
  const corMeio = new Color();
  const corHorizonte = new Color();
  const corMar = new Color();
  const corAstro = new Color();
  const mistura = new Color();
  const BRANCO = new Color(1, 1, 1);

  const ceuGeo = new PlaneGeometry(1200, 90, 1, 24);
  ceuGeo.setAttribute("color", new BufferAttribute(new Float32Array(ceuGeo.attributes.position.count * 3), 3));
  const ceu = new Mesh(ceuGeo, new MeshBasicMaterial({ vertexColors: true, fog: false, depthWrite: false }));
  ceu.position.set(0, 35, Z_LONGE - 22);
  ceu.renderOrder = -3;
  cena.add(ceu);

  const estrelasGeo = new BufferGeometry();
  const pontos = new Float32Array(150 * 3);
  for (let i = 0; i < 150; i++) {
    // posições fixas (sem sorteio a cada visita): o céu é sempre o mesmo
    const a = Math.sin(i * 12.9898) * 43758.5453;
    const b = Math.sin(i * 78.233) * 12543.1234;
    pontos[i * 3] = (a - Math.floor(a) - 0.5) * 320;
    pontos[i * 3 + 1] = 6.5 + (b - Math.floor(b)) * 17;
    pontos[i * 3 + 2] = Z_LONGE - 21;
  }
  estrelasGeo.setAttribute("position", new BufferAttribute(pontos, 3));
  const estrelas = new Points(estrelasGeo, new PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0.8, fog: false, depthWrite: false }));
  estrelas.renderOrder = -2;
  cena.add(estrelas);

  const brilho = new Mesh(
    new PlaneGeometry(32, 32),
    new MeshBasicMaterial({ map: texturaDeBrilho(), transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending }),
  );
  brilho.renderOrder = -2;
  cena.add(brilho);
  const astro = new Mesh(new CircleGeometry(6.2, 48), new MeshBasicMaterial({ fog: false }));
  astro.renderOrder = -1;
  cena.add(astro);

  /* ------------------------------- mar ------------------------------- */
  // Linhas finas onde os barcos navegam; dali ao horizonte, cada vez mais espaçadas.
  const linhasZ: number[] = [];
  for (let z = Z_PERTO; z > Z_FINO; z -= 0.6) linhasZ.push(z);
  for (let z = Z_FINO, passo = 0.75; z > Z_LONGE; passo *= 1.3, z -= passo) linhasZ.push(z);
  linhasZ.push(Z_LONGE);
  const LINHAS = linhasZ.length - 1;

  const total = (COLUNAS + 1) * (LINHAS + 1);
  const baseX = new Float32Array(total);
  const baseZ = new Float32Array(total);
  const posicoes = new Float32Array(total * 3);
  for (let i = 0; i <= LINHAS; i++) {
    const z = linhasZ[i];
    const largura = 36 + (Z_PERTO - z) * 2.4; // o leque abre com a distância
    for (let j = 0; j <= COLUNAS; j++) {
      const k = i * (COLUNAS + 1) + j;
      baseX[k] = (j / COLUNAS - 0.5) * largura;
      baseZ[k] = z;
      posicoes[k * 3] = baseX[k];
      posicoes[k * 3 + 2] = z;
    }
  }
  const indices: number[] = [];
  for (let i = 0; i < LINHAS; i++) {
    for (let j = 0; j < COLUNAS; j++) {
      const a = i * (COLUNAS + 1) + j;
      const b = a + 1;
      const c = a + COLUNAS + 1;
      indices.push(a, b, c, b, c + 1, c);
    }
  }
  const marGeo = new BufferGeometry();
  const posMar = new BufferAttribute(posicoes, 3);
  marGeo.setAttribute("position", posMar);
  marGeo.setIndex(indices);
  const marMat = new MeshStandardMaterial({ flatShading: true, roughness: 0.62, metalness: 0.04 });
  const mar = new Mesh(marGeo, marMat);
  mar.frustumCulled = false;
  cena.add(mar);

  const nevoa = new Fog(0xffffff, 26, 170);
  cena.fog = nevoa;
  const luzDoCeu = new HemisphereLight(0xffffff, 0x223344, 1);
  const luzDoAstro = new DirectionalLight(0xffffff, 1.2);
  const luzDeFrente = new DirectionalLight(0xffffff, 1);
  luzDeFrente.position.set(-5, 8, 20);
  cena.add(luzDoCeu, luzDoAstro, luzDeFrente);

  /* ------------------------------ barcos ----------------------------- */
  const cascoGeo = criarCasco();
  const bordaGeo = new BoxGeometry(2.2, 0.07, 0.74);
  bordaGeo.translate(0.08, 0.475, 0);
  const mastroGeo = new CylinderGeometry(0.03, 0.04, 2.14, 6);
  mastroGeo.translate(-0.05, 1.5, 0);
  const molduraGeo = criarVela(1.6, 1.2, 0.05);
  const velaGeo = criarVela(1.5, 1.1, 0.07);
  const flamulaGeo = new BufferGeometry();
  flamulaGeo.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0, 0.56, -0.13, 0, 0, -0.26, 0]), 3));
  const toqueGeo = new BoxGeometry(2.5, 3.1, 1.2);
  toqueGeo.translate(0.05, 1.45, 0);

  const cascoMat = new MeshStandardMaterial({ flatShading: true, roughness: 0.72 });
  const claroMat = new MeshStandardMaterial({ flatShading: true, roughness: 0.6 });
  const molduraMat = new MeshBasicMaterial({ side: DoubleSide });
  const flamulaMat = new MeshBasicMaterial({ side: DoubleSide });
  const toqueMat = new MeshBasicMaterial();

  const carregador = new TextureLoader();
  carregador.setCrossOrigin("anonymous");

  const lugares = lista.length === 2 ? DOIS_LUGARES : LUGARES;
  const barcos: Barco[] = lista.slice(0, lugares.length).map((dados, i) => {
    const lugar = lugares[i];
    const grupo = new Group();
    const vela = new MeshBasicMaterial({ map: texturaDeCartao(corDoTema(dados.token)), side: DoubleSide, toneMapped: false });
    grupo.add(new Mesh(cascoGeo, cascoMat), new Mesh(bordaGeo, claroMat), new Mesh(mastroGeo, claroMat), new Mesh(molduraGeo, molduraMat), new Mesh(velaGeo, vela));

    let flamula: Mesh | null = null;
    if (dados.nova) {
      // publicação que a pessoa ainda não viu leva uma flâmula no topo do mastro
      flamula = new Mesh(flamulaGeo, flamulaMat);
      flamula.position.set(-0.05, 2.64, 0);
      grupo.add(flamula);
    }
    const alvoDoToque = new Mesh(toqueGeo, toqueMat);
    alvoDoToque.visible = false; // o raio do toque acha mesmo assim
    grupo.add(alvoDoToque);
    cena.add(grupo);

    if (dados.imagem) {
      carregador.load(
        dados.imagem,
        (textura) => {
          if (destruido) {
            textura.dispose();
            return;
          }
          textura.colorSpace = SRGBColorSpace;
          enquadrarFoto(textura);
          vela.map?.dispose();
          vela.map = textura;
          vela.needsUpdate = true;
          palco.pedirQuadro();
        },
        undefined,
        () => {
          /* sem a foto fica o cartão da categoria */
        },
      );
    }

    return { id: dados.id, grupo, alvoDoToque, vela, flamula, x: 0, z: lugar.z, e: lugar.e, rumo: lugar.rumo, fase: i * 1.7, salto: 0, realce: 0, visivel: true };
  });

  /* ------------------------------- tema ------------------------------ */
  function pintar() {
    const escuro = document.documentElement.classList.contains("dark");
    const azul = corDoTema("--secondary");
    const azulMedio = corDoTema("--rios-blue");
    const azulClaro = corDoTema("--rios-blue-light");
    const terra = corDoTema("--primary");
    corTopo.copy(azul);
    if (escuro) {
      corMeio.copy(azul).lerp(azulMedio, 0.25);
      corHorizonte.copy(azul).lerp(azulMedio, 0.55);
      corMar.copy(corDoTema("--background")).lerp(azul, 0.5);
      corAstro.setRGB(0.92, 0.95, 1);
    } else {
      corMeio.copy(azulMedio).lerp(azul, 0.25);
      corHorizonte.copy(terra).lerp(BRANCO, 0.52);
      corMar.copy(azulMedio).lerp(azul, 0.3);
      corAstro.copy(corDoTema("--rios-terra-light")).lerp(BRANCO, 0.45);
    }

    // Céu: cor quente só perto do horizonte; dali para cima, o azul do tema
    // (é sobre ele que fica o título).
    const p = ceuGeo.attributes.position;
    const cores = ceuGeo.attributes.color as BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const v = limitar((p.getY(i) + ceu.position.y - 3.5) / 18, 0, 1);
      if (v < 0.3) mistura.copy(corHorizonte).lerp(corMeio, suave(v / 0.3));
      else mistura.copy(corMeio).lerp(corTopo, suave(Math.min(1, (v - 0.3) / 0.6)));
      cores.setXYZ(i, mistura.r, mistura.g, mistura.b);
    }
    cores.needsUpdate = true;

    nevoa.color.copy(corHorizonte).lerp(corMeio, escuro ? 0 : 0.25);
    marMat.color.copy(corMar);
    luzDoCeu.color.copy(BRANCO).lerp(azulClaro, 0.3);
    luzDoCeu.groundColor.copy(azul);
    luzDoCeu.intensity = escuro ? 0.55 : 1.05;
    luzDoAstro.color.copy(corAstro);
    luzDoAstro.intensity = escuro ? 1.1 : 1.2;
    luzDeFrente.intensity = escuro ? 0.5 : 1;
    (astro.material as MeshBasicMaterial).color.copy(corAstro);
    (brilho.material as MeshBasicMaterial).color.copy(corAstro);
    (brilho.material as MeshBasicMaterial).opacity = escuro ? 0.3 : 0.55;
    estrelas.visible = escuro;

    cascoMat.color.copy(terra);
    claroMat.color.copy(BRANCO).lerp(terra, 0.08);
    molduraMat.color.setScalar(escuro ? 0.86 : 1);
    flamulaMat.color.copy(corDoTema("--rios-terra-light")).lerp(BRANCO, 0.2);
    for (const b of barcos) b.vela.color.setScalar(escuro ? 0.84 : 1);
    arrumar();
    palco.pedirQuadro();
  }

  /* ------------------------------ arranjo ---------------------------- */
  function arrumar() {
    const largura = Math.max(1, palco.largura());
    const alturaDaCaixa = Math.max(1, palco.altura());
    const aspecto = largura / alturaDaCaixa;
    const [de, ate] = o.faixa ?? [0.08, 0.92];
    const cabem = ((ate - de) * largura) / alturaDaCaixa >= RAZAO_PARA_CINCO ? lugares.length : Math.min(3, lugares.length);

    barcos.forEach((b, i) => {
      // distância ao longo do eixo da câmera, à meia altura do barco
      const noEixo = (Z_DA_CAMERA - b.z) * Math.cos(PITCH) + (ALTURA_DA_CAMERA - 1.2) * Math.sin(PITCH);
      const meiaLargura = noEixo * TANGENTE * aspecto;
      const fracao = de + (ate - de) * lugares[i].u;
      // o barco inteiro fica dentro da caixa, mesmo no canto da faixa
      const margem = Math.min(0.45, (1.25 * b.e) / (2 * meiaLargura));
      b.x = (limitar(fracao, margem, 1 - margem) * 2 - 1) * meiaLargura;
      b.visivel = i < cabem;
      b.grupo.visible = b.visivel;
    });

    // O sol (ou a lua) nasce do lado esquerdo da faixa dos barcos: o direito é do balão do Paulo.
    const escuro = document.documentElement.classList.contains("dark");
    const meiaLarguraDoFundo = (Z_DA_CAMERA - Z_LONGE) * TANGENTE * aspecto;
    const fracaoDoAstro = limitar(o.astroEm ?? de + (ate - de) * 0.12, 0.14, 0.86);
    const xDoAstro = (fracaoDoAstro * 2 - 1) * meiaLarguraDoFundo;
    astro.position.set(xDoAstro, escuro ? 12.6 : 9.6, Z_LONGE - 18);
    brilho.position.set(xDoAstro, escuro ? 12.6 : 9.6, Z_LONGE - 19);
    luzDoAstro.position.set(xDoAstro * 0.35, escuro ? 30 : 12, -70);
  }

  /* ------------------------------ quadro ----------------------------- */
  function aoQuadro(dt: number, agora: number): boolean {
    if (!pronto) return false;
    if (apareceu && inicio == null) inicio = agora;
    const t = o.reduzido ? 2.4 : agora;
    for (let k = 0; k < total; k++) posicoes[k * 3 + 1] = altura(baseX[k], baseZ[k], t);
    posMar.needsUpdate = true;

    const girando = giro?.avancar(dt) ?? false;
    const balanco = o.reduzido ? 0 : Math.sin(agora * 0.13) * 0.022;
    posicionarCamera(camera, ALVO, DISTANCIA, (giro?.yaw ?? 0) + balanco, giro?.pitch ?? PITCH);

    let animando = false;
    barcos.forEach((b, i) => {
      if (!b.visivel) return;
      const entrada = o.reduzido ? 1 : inicio == null ? 0 : limitar((agora - inicio - i * 0.16) / 1.1, 0, 1);
      if (entrada < 1) animando = true;
      const alvoDoRealce = sobre === b.id ? 1 : 0;
      if (b.realce !== alvoDoRealce) {
        b.realce = aproximar(b.realce, alvoDoRealce, dt, 12);
        animando = true;
      }
      if (b.salto > 0) {
        b.salto = Math.max(0, b.salto - dt / 0.62);
        animando = true;
      }

      const x = b.x - (1 - chegada(entrada)) * 24; // chegam navegando pela esquerda
      const y = altura(x, b.z, t) * 0.85;
      const inclinacaoX = altura(x + 0.7, b.z, t) - altura(x - 0.7, b.z, t);
      const inclinacaoZ = altura(x, b.z + 0.7, t) - altura(x, b.z - 0.7, t);
      const pulo = b.salto > 0 ? Math.sin(Math.PI * (1 - b.salto)) * 0.6 : 0;
      b.grupo.position.set(x, y - 0.04 + pulo * b.e + 0.1 * b.realce, b.z);
      b.grupo.rotation.set(-inclinacaoZ * 0.5, b.rumo + (o.reduzido ? 0 : Math.sin(agora * 0.42 + b.fase) * 0.07), inclinacaoX * 0.5 - pulo * 0.12);
      b.grupo.scale.setScalar(b.e * (1 + 0.07 * b.realce));
      if (b.flamula) b.flamula.rotation.y = o.reduzido ? 0.2 : Math.sin(agora * 5.2 + b.fase) * 0.55;
    });

    return !o.reduzido || girando || animando || !!giro?.arrastando;
  }

  const topo = new Vector3();
  const naTela = { x: 0, y: 0 };
  function posicionarRotulos() {
    if (!pronto || !o.aoPosicionar) return;
    for (const b of barcos) {
      topo.set(b.grupo.position.x, b.grupo.position.y + 2.72 * b.grupo.scale.y, b.z);
      const frente = palco.projetar(topo, naTela);
      o.aoPosicionar(b.id, naTela.x, naTela.y, b.visivel && frente && naTela.x > -40 && naTela.x < palco.largura() + 40);
    }
  }

  /* ------------------------------ toque ------------------------------ */
  const raio = new Raycaster();
  const ponteiro = new Vector2();
  const alvos: Object3D[] = barcos.map((b) => b.alvoDoToque);
  function barcoEm(x: number, y: number): Barco | null {
    ponteiro.set((x / palco.largura()) * 2 - 1, -(y / palco.altura()) * 2 + 1);
    raio.setFromCamera(ponteiro, camera);
    const acerto = raio.intersectObjects(alvos, false)[0];
    if (!acerto) return null;
    return barcos.find((b) => b.alvoDoToque === acerto.object && b.visivel) ?? null;
  }

  giro = controlarGiro(tela, {
    yaw: 0,
    pitch: PITCH,
    aberturaYaw: 0.3,
    pitchMin: PITCH - 0.015,
    pitchMax: PITCH + 0.05,
    aoMexer: palco.pedirQuadro,
    aoTocar: (x, y) => {
      const b = barcoEm(x, y);
      if (!b) return;
      b.salto = 1;
      palco.pedirQuadro();
      o.aoEscolher(b.id);
    },
  });

  function aoMoverMouse(e: PointerEvent) {
    if (e.pointerType !== "mouse" || giro?.arrastando) return;
    const caixaDaTela = tela.getBoundingClientRect();
    const b = barcoEm(e.clientX - caixaDaTela.left, e.clientY - caixaDaTela.top);
    const novo = b?.id ?? null;
    tela.style.cursor = novo ? "pointer" : "grab";
    if (novo === sobre) return;
    sobre = novo;
    o.aoPassar?.(sobre);
    palco.pedirQuadro();
  }
  function aoSairMouse() {
    if (!sobre) return;
    sobre = null;
    o.aoPassar?.(null);
    palco.pedirQuadro();
  }
  tela.addEventListener("pointermove", aoMoverMouse);
  tela.addEventListener("pointerleave", aoSairMouse);

  pronto = true;
  pintar();
  const pararDeObservar = observarTema(pintar);

  return {
    saltar(id) {
      const b = barcos.find((x) => x.id === id);
      if (!b) return;
      b.salto = 1;
      palco.pedirQuadro();
    },
    destruir() {
      destruido = true;
      pararDeObservar();
      tela.removeEventListener("pointermove", aoMoverMouse);
      tela.removeEventListener("pointerleave", aoSairMouse);
      giro?.destruir();
      const materiais = new Set<Material>();
      cena.traverse((objeto) => {
        const malha = objeto as Mesh;
        malha.geometry?.dispose?.();
        const material = malha.material as Material | Material[] | undefined;
        if (Array.isArray(material)) material.forEach((m) => materiais.add(m));
        else if (material) materiais.add(material);
      });
      for (const material of materiais) {
        (material as MeshBasicMaterial).map?.dispose();
        material.dispose();
      }
      palco.destruir();
    },
  };
}
