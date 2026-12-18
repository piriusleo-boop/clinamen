/**
 * Constantes e construções geométricas puras da identidade visual institucional CLINAMEN.
 * Finalidade estritamente visual e arquitetônica: nenhuma construção aqui modela fenômenos
 * físicos, astronômicos ou estatísticos reais.
 */

export const HELLENIC_PALETTE = {
  marble: '#F6F3EB',
  limestone: '#E9E3D5',
  mineralWhite: '#FFFEFA',
  stoneLight: '#D8D0C0',
  celestialNavy: '#192E40',
  astronomicalBlue: '#29465B',
  mineralBlue: '#52616A',
  bronzeAged: '#A38A55',
  bronzeDark: '#80683C',
  terracotta: '#8A4935',
  graphite: '#252A2D',
  scientificGray: '#52616A',
  stateOk: '#365B49',
  stateWarn: '#80521E',
  stateErr: '#913E35',
} as const;

export const FIBONACCI_SPACING_PX = [3, 5, 8, 13, 21, 34, 55, 89, 144] as const;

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
  arcPath: string;
}

export const FIBONACCI_SPIRAL_TERMS = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89] as const;

/**
 * Constrói o ladrilhamento exato dos quadrados adjacentes de Fibonacci (1 até 89)
 * em um retângulo 144 × 89 com seus respectivos arcos de quarto de circunferência.
 */
export function buildFibonacciTiling(): {
  width: number;
  height: number;
  squares: FibonacciSquareSpec[];
  spiralPath: string;
} {
  // Direções anti-horárias (0: base/direita, 1: cima, 2: esquerda, 3: baixo)
  // Assim o 11º termo (89, i=10, dir=2 esquerda) completa exatamente 144 × 89 em paisagem.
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
    // Arcos contínuos de quarto de círculo (sweep=0 anti-horário em SVG) com tangência C¹
    let x1 = nx;
    let y1 = ny;
    let x2 = nx;
    let y2 = ny;

    if (sq.dir === 0) {
      // Centro (nx, ny): de (nx, ny + s) até (nx + s, ny)
      x1 = nx;
      y1 = ny + s;
      x2 = nx + s;
      y2 = ny;
    } else if (sq.dir === 1) {
      // Centro (nx, ny + s): de (nx + s, ny + s) até (nx, ny)
      x1 = nx + s;
      y1 = ny + s;
      x2 = nx;
      y2 = ny;
    } else if (sq.dir === 2) {
      // Centro (nx + s, ny + s): de (nx + s, ny) até (nx, ny + s)
      x1 = nx + s;
      y1 = ny;
      x2 = nx;
      y2 = ny + s;
    } else {
      // Centro (nx + s, ny): de (nx, ny) até (nx + s, ny + s)
      x1 = nx;
      y1 = ny;
      x2 = nx + s;
      y2 = ny + s;
    }

    const arcPath = `M ${x1} ${y1} A ${s} ${s} 0 0 0 ${x2} ${y2}`;
    return { size: s, x: nx, y: ny, arcPath };
  });

  const spiralPath = squares
    .map((sq, idx) => (idx === 0 ? sq.arcPath : sq.arcPath.replace(/^M [^A]+/, '')))
    .join(' ');

  return { width, height, squares, spiralPath };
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
