/**
 * Constantes e construções geométricas puras da direção de arte do Observatório Greco-Romano CLINAMEN.
 * Finalidade estritamente visual e arquitetônica: nenhuma construção aqui modela fenômenos
 * físicos, astronômicos ou estatísticos reais nem constitui reconstrução arqueológica.
 */

export const HELLENIC_PALETTE = {
  marble: '#F6F3EB',
  limestone: '#E9E3D5',
  mineralWhite: '#FFFEFA',
  stoneLight: '#D8D0C0',
  sky: '#071321',
  celestialNavy: '#192E40',
  astronomicalBlue: '#29465B',
  mineralBlue: '#52616A',
  bronzeAged: '#A38A55',
  bronzeDark: '#80683C',
  goldLight: '#D6BD84',
  terracotta: '#8A4935',
  graphite: '#252A2D',
  scientificGray: '#52616A',
  stateOk: '#365B49',
  stateWarn: '#80521E',
  stateErr: '#913E35',
} as const;

export const FIBONACCI_SPACING_PX = [3, 5, 8, 13, 21, 34, 55, 89, 144, 233] as const;

export const GOLDEN_RATIO_PHI = (1 + Math.sqrt(5)) / 2;

export const EMBLEM_RADII = [13, 21, 34] as const;
export const EMBLEM_VIEWBOX = 89 as const;

export const CELESTIAL_SPHERE_RADII = [21, 34, 55, 89, 144] as const;
export const CELESTIAL_SPHERE_VIEWBOX = 377 as const;

export const MEANDER_UNIT_WIDTH = 21 as const;
export const MEANDER_UNIT_HEIGHT = 13 as const;

/**
 * Pontos da unidade modular contínua do meandro helênico em grade 21 × 13.
 * Todos os comprimentos de segmento são derivados de números da sequência de Fibonacci (2, 5, 8, 13),
 * sem autointerseção e com junção contínua entre (0, 10) e (21, 10).
 */
export const MEANDER_UNIT_POINTS: ReadonlyArray<readonly [number, number]> = [
  [0, 10],
  [13, 10],
  [13, 5],
  [8, 5],
  [8, 7],
  [3, 7],
  [3, 2],
  [16, 2],
  [16, 10],
  [21, 10],
];

export function buildMeanderTilePath(offsetX: number): string {
  return MEANDER_UNIT_POINTS.map(
    ([x, y], idx) => `${idx === 0 ? 'M' : 'L'}${x + offsetX} ${y}`
  ).join(' ');
}

export interface FibonacciSquareSpec {
  size: number;
  x: number;
  y: number;
  dir: number;
  centerX: number;
  centerY: number;
  startAngle: number;
  endAngle: number;
  startPoint: readonly [number, number];
  endPoint: readonly [number, number];
  arcPath: string;
}

export const FIBONACCI_SPIRAL_TERMS = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89] as const;

/**
 * Constrói o ladrilhamento exato dos quadrados adjacentes de Fibonacci (1 até 89)
 * em um retângulo 144 × 89 com seus respectivos arcos de quarto de circunferência C¹-contínuos.
 * Distinto da espiral logarítmica áurea (ver `sampleLogarithmicGoldenSpiral`).
 */
export function buildFibonacciTiling(): {
  width: number;
  height: number;
  squares: FibonacciSquareSpec[];
  spiralPath: string;
} {
  type RawSq = { size: number; x: number; y: number; dir: number };
  const raw: RawSq[] = [];

  let minX = 0;
  let minY = 0;
  let maxX = 1;
  let maxY = 1;

  raw.push({ size: 1, x: 0, y: 0, dir: 0 });

  for (let i = 1; i < FIBONACCI_SPIRAL_TERMS.length; i += 1) {
    const s = FIBONACCI_SPIRAL_TERMS[i];
    const dir = i % 4; // 1: cima, 2: esquerda, 3: baixo, 0: direita
    let x = 0;
    let y = 0;
    if (dir === 1) {
      x = minX;
      y = minY - s;
      minY -= s;
    } else if (dir === 2) {
      x = minX - s;
      y = minY;
      minX -= s;
    } else if (dir === 3) {
      x = minX;
      y = maxY;
      maxY += s;
    } else {
      x = maxX;
      y = minY;
      maxX += s;
    }
    raw.push({ size: s, x, y, dir });
  }

  const width = maxX - minX;
  const height = maxY - minY;

  const squares: FibonacciSquareSpec[] = raw.map((sq) => {
    const nx = sq.x - minX;
    const ny = sq.y - minY;
    const s = sq.size;
    let x1 = nx;
    let y1 = ny;
    let x2 = nx;
    let y2 = ny;
    let centerX = nx;
    let centerY = ny;
    let startAngle = 0;
    let endAngle = 0;

    if (sq.dir === 0) {
      // Centro (nx, ny): de (nx, ny + s) até (nx + s, ny) -> ângulo +π/2 para 0
      centerX = nx;
      centerY = ny;
      x1 = nx;
      y1 = ny + s;
      x2 = nx + s;
      y2 = ny;
      startAngle = Math.PI / 2;
      endAngle = 0;
    } else if (sq.dir === 1) {
      // Centro (nx, ny + s): de (nx + s, ny + s) até (nx, ny) -> ângulo 0 para -π/2
      centerX = nx;
      centerY = ny + s;
      x1 = nx + s;
      y1 = ny + s;
      x2 = nx;
      y2 = ny;
      startAngle = 0;
      endAngle = -Math.PI / 2;
    } else if (sq.dir === 2) {
      // Centro (nx + s, ny + s): de (nx + s, ny) até (nx, ny + s) -> ângulo -π/2 para -π
      centerX = nx + s;
      centerY = ny + s;
      x1 = nx + s;
      y1 = ny;
      x2 = nx;
      y2 = ny + s;
      startAngle = -Math.PI / 2;
      endAngle = -Math.PI;
    } else {
      // Centro (nx + s, ny): de (nx, ny) até (nx + s, ny + s) -> ângulo π para π/2
      centerX = nx + s;
      centerY = ny;
      x1 = nx;
      y1 = ny;
      x2 = nx + s;
      y2 = ny + s;
      startAngle = Math.PI;
      endAngle = Math.PI / 2;
    }

    const arcPath = `M ${x1} ${y1} A ${s} ${s} 0 0 0 ${x2} ${y2}`;
    return {
      size: s,
      x: nx,
      y: ny,
      dir: sq.dir,
      centerX,
      centerY,
      startAngle,
      endAngle,
      startPoint: [x1, y1] as const,
      endPoint: [x2, y2] as const,
      arcPath,
    };
  });

  const spiralPath = squares
    .map((sq, idx) => (idx === 0 ? sq.arcPath : sq.arcPath.replace(/^M [^A]+/, '')))
    .join(' ');

  return { width, height, squares, spiralPath };
}

/**
 * Espiral logarítmica áurea pura: r(θ) = a · exp[(2 ln φ / π) · θ].
 * Mantida matematicamente separada da aproximação por arcos de Fibonacci (§7).
 */
export function sampleLogarithmicGoldenSpiral(
  a: number,
  thetaStart: number,
  thetaEnd: number,
  steps = 72
): Array<{ x: number; y: number; r: number; theta: number }> {
  const b = (2 * Math.log(GOLDEN_RATIO_PHI)) / Math.PI;
  const pts: Array<{ x: number; y: number; r: number; theta: number }> = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const theta = thetaStart + (thetaEnd - thetaStart) * t;
    const r = a * Math.exp(b * theta);
    pts.push({
      x: r * Math.cos(theta),
      y: r * Math.sin(theta),
      r,
      theta,
    });
  }
  return pts;
}

export interface PerspectiveFloorConfig {
  /** Posição horizontal do centro de fuga (coordenadas do SVG) */
  centerX: number;
  /** Y da borda traseira (mais distante) do plano de piso */
  topY: number;
  /** Y da borda frontal (mais próxima) do plano de piso */
  bottomY: number;
  /** Largura total na borda traseira */
  topWidth: number;
  /** Largura total na borda frontal */
  bottomWidth: number;
  /** Fator de compressão perspectiva em profundidade (zFar / zNear > 1) */
  depthRatio: number;
}

/**
 * Projeta ponto normalizado (u, v) ∈ [0, 1]² de um ladrilhamento plano para um plano de piso
 * em perspectiva com escorço real (1/z) para o incrustado geométrico de bronze da rotunda.
 */
export function projectPointToPerspectiveFloor(
  u: number,
  v: number,
  cfg: PerspectiveFloorConfig
): { x: number; y: number } {
  // v = 0 corresponde ao fundo (distante), v = 1 à frente (próximo).
  // Interpolação projetiva em 1/z garante linhas retas convergindo para o ponto de fuga.
  const zNear = 1;
  const zFar = Math.max(1.05, cfg.depthRatio);
  const invZNear = 1 / zNear;
  const invZFar = 1 / zFar;
  const z = zFar + (zNear - zFar) * v;
  const invZ = 1 / z;
  const p = (invZ - invZFar) / (invZNear - invZFar); // ∈ [0, 1] com escorço projetivo

  const y = cfg.topY + (cfg.bottomY - cfg.topY) * p;
  const widthAtY = cfg.topWidth + (cfg.bottomWidth - cfg.topWidth) * p;
  const x = cfg.centerX + (u - 0.5) * widthAtY;
  return { x, y };
}

export interface PerspectiveFibonacciFloorInlay {
  /** Polígonos projetados dos quadrados de Fibonacci (4 vértices cada) */
  squarePolygons: string[];
  /** Polilinha projetada contínua dos arcos de quarto de círculo */
  spiralPath: string;
  /** Contorno externo projetado do retângulo 144 × 89 */
  outerFramePolygon: string;
  /** Limites reais em X e Y para verificação geométrica */
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
}

/**
 * Calcula primeiro o ladrilhamento plano de Fibonacci (144 × 89) e seus arcos C¹,
 * projetando-os em seguida no plano perspectivo do piso de mármore da rotunda.
 */
export function buildPerspectiveFibonacciFloorInlay(
  cfg: PerspectiveFloorConfig,
  samplesPerArc = 16
): PerspectiveFibonacciFloorInlay {
  const tiling = buildFibonacciTiling();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const project = (px: number, py: number) => {
    const pt = projectPointToPerspectiveFloor(px / tiling.width, py / tiling.height, cfg);
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
    return pt;
  };

  const fmt = (n: number) => n.toFixed(2);

  const squarePolygons = tiling.squares.map((sq) => {
    const corners = [
      project(sq.x, sq.y),
      project(sq.x + sq.size, sq.y),
      project(sq.x + sq.size, sq.y + sq.size),
      project(sq.x, sq.y + sq.size),
    ];
    return corners.map((c) => `${fmt(c.x)},${fmt(c.y)}`).join(' ');
  });

  const frameCorners = [
    project(0, 0),
    project(tiling.width, 0),
    project(tiling.width, tiling.height),
    project(0, tiling.height),
  ];
  const outerFramePolygon = frameCorners.map((c) => `${fmt(c.x)},${fmt(c.y)}`).join(' ');

  const spiralCommands: string[] = [];
  tiling.squares.forEach((sq, sqIdx) => {
    const startStep = sqIdx === 0 ? 0 : 1;
    for (let step = startStep; step <= samplesPerArc; step += 1) {
      const t = step / samplesPerArc;
      const angle = sq.startAngle + (sq.endAngle - sq.startAngle) * t;
      const px = sq.centerX + sq.size * Math.cos(angle);
      const py = sq.centerY + sq.size * Math.sin(angle);
      const projected = project(px, py);
      spiralCommands.push(`${spiralCommands.length === 0 ? 'M' : 'L'} ${fmt(projected.x)} ${fmt(projected.y)}`);
    }
  });

  return {
    squarePolygons,
    spiralPath: spiralCommands.join(' '),
    outerFramePolygon,
    bounds: { minX, maxX, minY, maxY },
  };
}

export type PlatonicSolidType =
  | 'tetrahedron'
  | 'cube'
  | 'octahedron'
  | 'dodecahedron'
  | 'icosahedron';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedSolidEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  avgZ: number;
  isFront: boolean;
}

export interface ProjectedSolidVertex {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPlatonicSolid {
  type: PlatonicSolidType;
  vertices: ProjectedSolidVertex[];
  edges: ProjectedSolidEdge[];
  vertexCount: number;
  edgeCount: number;
}

function normalizeVec3(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function buildEdgesByNearestDistance(vertices: Vec3[]): Array<[number, number]> {
  let minDist = Infinity;
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      const d = Math.hypot(
        vertices[i].x - vertices[j].x,
        vertices[i].y - vertices[j].y,
        vertices[i].z - vertices[j].z
      );
      if (d > 1e-6 && d < minDist) minDist = d;
    }
  }
  const tol = minDist * 0.04;
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      const d = Math.hypot(
        vertices[i].x - vertices[j].x,
        vertices[i].y - vertices[j].y,
        vertices[i].z - vertices[j].z
      );
      if (Math.abs(d - minDist) <= tol) {
        edges.push([i, j]);
      }
    }
  }
  return edges;
}

export function getPlatonicSolidMesh(type: PlatonicSolidType): {
  vertices: Vec3[];
  edges: Array<[number, number]>;
} {
  const phi = GOLDEN_RATIO_PHI;
  const invPhi = 1 / phi;
  let raw: Array<[number, number, number]> = [];

  if (type === 'tetrahedron') {
    raw = [
      [1, 1, 1],
      [1, -1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
    ];
  } else if (type === 'cube') {
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) {
          raw.push([x, y, z]);
        }
      }
    }
  } else if (type === 'octahedron') {
    raw = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
  } else if (type === 'icosahedron') {
    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        raw.push([0, s1, s2 * phi]);
        raw.push([s1, s2 * phi, 0]);
        raw.push([s2 * phi, 0, s1]);
      }
    }
  } else {
    // Dodecaedro regular: 8 vértices do cubo + 12 permutações cíclicas de (0, ±1/φ, ±φ)
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) {
          raw.push([x, y, z]);
        }
      }
    }
    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        raw.push([0, s1 * invPhi, s2 * phi]);
        raw.push([s1 * invPhi, s2 * phi, 0]);
        raw.push([s2 * phi, 0, s1 * invPhi]);
      }
    }
  }

  const vertices = raw.map(([x, y, z]) => normalizeVec3({ x, y, z }));
  const edges = buildEdgesByNearestDistance(vertices);
  return { vertices, edges };
}

/**
 * Projeta um dos 5 sólidos platônicos exatos em 2D com rotação 3D suave e ordenação de profundidade
 * para medalhões arquitetônicos de bronze (§7).
 */
export function buildPlatonicSolidProjection(
  type: PlatonicSolidType,
  cx: number,
  cy: number,
  radius: number,
  rotX = 0.42,
  rotY = 0.58
): ProjectedPlatonicSolid {
  const { vertices, edges } = getPlatonicSolidMesh(type);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const camDist = 4.2;

  const projected: ProjectedSolidVertex[] = vertices.map((v) => {
    // Rotação em Y depois X
    const x1 = v.x * cosY + v.z * sinY;
    const z1 = -v.x * sinY + v.z * cosY;
    const y2 = v.y * cosX - z1 * sinX;
    const z2 = v.y * sinX + z1 * cosX;
    const scale = camDist / (camDist - z2);
    return {
      x: cx + x1 * radius * scale * 0.86,
      y: cy - y2 * radius * scale * 0.86,
      z: z2,
    };
  });

  const projectedEdges: ProjectedSolidEdge[] = edges
    .map(([a, b]) => {
      const va = projected[a];
      const vb = projected[b];
      const avgZ = (va.z + vb.z) / 2;
      return {
        x1: va.x,
        y1: va.y,
        x2: vb.x,
        y2: vb.y,
        avgZ,
        isFront: avgZ >= -0.08,
      };
    })
    .sort((e1, e2) => e1.avgZ - e2.avgZ);

  return {
    type,
    vertices: projected,
    edges: projectedEdges,
    vertexCount: vertices.length,
    edgeCount: edges.length,
  };
}

export interface DeterministicStar {
  id: number;
  x: number;
  y: number;
  r: number;
  opacity: number;
  tint: string;
  twinkle: boolean;
  delaySec: number;
}

/**
 * Gera campo estelar decorativo esparso com semente fixa (Mulberry32) dentro de uma abertura
 * elíptica/circular de óculo — sem grade regular e sem signos astrológicos (§4, §15).
 */
export function generateDeterministicStarfield(
  count: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed = 1013421
): DeterministicStar[] {
  let state = seed >>> 0;
  const rand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const stars: DeterministicStar[] = [];
  for (let i = 0; i < count; i += 1) {
    // Amostragem uniforme em disco unitário (evita adensamento polar)
    const angle = rand() * Math.PI * 2;
    const radial = Math.sqrt(rand()) * 0.92;
    const x = cx + Math.cos(angle) * rx * radial;
    const y = cy + Math.sin(angle) * ry * radial;
    const tier = rand();
    const r = tier > 0.88 ? 1.55 : tier > 0.55 ? 1.05 : 0.65;
    const opacity = tier > 0.88 ? 0.9 : tier > 0.55 ? 0.62 : 0.36;
    const tint = tier > 0.82 ? '#F6F3EB' : tier > 0.45 ? '#DCE8F5' : '#D6BD84';
    const twinkle = i % 5 === 0;
    const delaySec = Number((rand() * 4.5).toFixed(2));
    stars.push({ id: i, x, y, r, opacity, tint, twinkle, delaySec });
  }
  return stars;
}

/**
 * Calcula razão de contraste WCAG 2.1 entre duas cores hexadecimais (#RRGGBB).
 */
export function computeContrastRatio(hexA: string, hexB: string): number {
  const toLuminance = (hex: string): number => {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
  const l1 = toLuminance(hexA);
  const l2 = toLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
