import { useMemo } from 'react';
import {
  buildFibonacciTiling,
  buildMeanderTilePath,
  CELESTIAL_SPHERE_RADII,
  CELESTIAL_SPHERE_VIEWBOX,
  EMBLEM_RADII,
  EMBLEM_VIEWBOX,
  HELLENIC_PALETTE,
  MEANDER_UNIT_HEIGHT,
  MEANDER_UNIT_WIDTH,
} from '../utils/hellenicGeometryMath';

interface EmblemProps {
  size?: number;
  className?: string;
}

/**
 * Emblema geométrico institucional CLINAMEN (§5).
 * Círculos concêntricos em raios de Fibonacci (13, 21, 34), trajetória regular e
 * trajetória com desvio angular sutil (alusão visual ao clinamen, sem caráter de modelo físico).
 */
export function ClinamenEmblem({ size = 34, className = '' }: EmblemProps) {
  const c = EMBLEM_VIEWBOX / 2;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${EMBLEM_VIEWBOX} ${EMBLEM_VIEWBOX}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Círculo externo de enquadramento */}
      <circle
        cx={c}
        cy={c}
        r={42}
        stroke={HELLENIC_PALETTE.bronzeAged}
        strokeWidth="1"
        strokeOpacity="0.85"
      />
      {/* Círculos concêntricos com raios de Fibonacci 34, 21 e 13 */}
      <circle
        cx={c}
        cy={c}
        r={EMBLEM_RADII[2]}
        stroke={HELLENIC_PALETTE.celestialNavy}
        strokeWidth="1.35"
      />
      <circle
        cx={c}
        cy={c}
        r={EMBLEM_RADII[1]}
        stroke={HELLENIC_PALETTE.bronzeAged}
        strokeWidth="1.1"
      />
      <circle
        cx={c}
        cy={c}
        r={EMBLEM_RADII[0]}
        stroke={HELLENIC_PALETTE.astronomicalBlue}
        strokeWidth="0.95"
        strokeOpacity="0.85"
      />
      {/* Eixo horizontal sutil de observação */}
      <line
        x1={10.5}
        y1={c}
        x2={78.5}
        y2={c}
        stroke={HELLENIC_PALETTE.stoneLight}
        strokeWidth="0.85"
      />
      {/* Trajetória geométrica regular (referência) */}
      <line
        x1={c}
        y1={6}
        x2={c}
        y2={83}
        stroke={HELLENIC_PALETTE.mineralBlue}
        strokeWidth="1.05"
        strokeDasharray="2.5 2.5"
      />
      {/* Segunda trajetória com desvio angular sutil (alusão visual ao clinamen) */}
      <path
        d={`M ${c} 6 L ${c} ${c} L 57.5 81`}
        stroke={HELLENIC_PALETTE.celestialNavy}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Ponto de referência do fenômeno observado */}
      <circle
        cx={c}
        cy={c}
        r={3}
        fill={HELLENIC_PALETTE.terracotta}
        stroke={HELLENIC_PALETTE.mineralWhite}
        strokeWidth="1"
      />
    </svg>
  );
}

interface MeanderProps {
  /** Quantidade de módulos 21×13 em telas largas; telas menores reduzem por corte limpo sem distorção. */
  tiles?: number;
  className?: string;
}

/**
 * Friso de meandro helênico vetorial contínuo (§12–§13).
 * Unidade modular 21 × 13 com segmentos internos em passos de Fibonacci.
 * Uso restrito ao pórtico superior, aberturas de grandes seções e rodapé institucional.
 */
export function HellenicMeanderFrieze({ tiles = 42, className = '' }: MeanderProps) {
  const pathData = useMemo(() => {
    const segments: string[] = [];
    for (let i = 0; i < tiles; i += 1) {
      segments.push(buildMeanderTilePath(i * MEANDER_UNIT_WIDTH));
    }
    return segments.join(' ');
  }, [tiles]);

  const totalWidth = tiles * MEANDER_UNIT_WIDTH;

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden select-none leading-none ${className}`}
    >
      <svg
        width={totalWidth}
        height={MEANDER_UNIT_HEIGHT}
        viewBox={`0 0 ${totalWidth} ${MEANDER_UNIT_HEIGHT}`}
        fill="none"
        preserveAspectRatio="xMinYMid slice"
        className="block h-[13px] min-w-full"
        focusable="false"
      >
        <path
          d={pathData}
          stroke={HELLENIC_PALETTE.bronzeAged}
          strokeWidth="1.05"
          strokeLinecap="square"
          strokeLinejoin="miter"
          strokeOpacity="0.82"
        />
      </svg>
    </div>
  );
}

interface CelestialSphereProps {
  className?: string;
}

/**
 * Composição vetorial institucional de esfera celeste geométrica (§14–§15).
 * ViewBox 377 × 377; círculos concêntricos em raios de Fibonacci (21, 34, 55, 89, 144),
 * três elipses inclinadas de observação e trajetória com desvio mínimo.
 * Elemento estritamente estático e ornamental (não representa mapa astronômico real).
 */
export function CelestialSphereDiagram({ className = '' }: CelestialSphereProps) {
  const c = CELESTIAL_SPHERE_VIEWBOX / 2;
  const ticks = useMemo(() => {
    return Array.from({ length: 24 }, (_, idx) => {
      const deg = idx * 15;
      const rad = (deg * Math.PI) / 180;
      const isMajor = idx % 3 === 0;
      const rInner = isMajor ? 156 : 162;
      const rOuter = 169;
      return {
        deg,
        x1: c + Math.cos(rad) * rInner,
        y1: c + Math.sin(rad) * rInner,
        x2: c + Math.cos(rad) * rOuter,
        y2: c + Math.sin(rad) * rOuter,
        isMajor,
      };
    });
  }, [c]);

  return (
    <svg
      viewBox={`0 0 ${CELESTIAL_SPHERE_VIEWBOX} ${CELESTIAL_SPHERE_VIEWBOX}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`block h-auto w-full max-w-[377px] select-none ${className}`}
    >
      {/* Anel externo graduado (geométrico, sem signos astrológicos) */}
      <circle
        cx={c}
        cy={c}
        r={169}
        stroke={HELLENIC_PALETTE.stoneLight}
        strokeWidth="0.9"
      />
      {ticks.map((t) => (
        <line
          key={t.deg}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.isMajor ? HELLENIC_PALETTE.bronzeAged : HELLENIC_PALETTE.stoneLight}
          strokeWidth={t.isMajor ? '1.15' : '0.8'}
        />
      ))}

      {/* Eixos ortogonais sutis */}
      <line
        x1={20}
        y1={c}
        x2={357}
        y2={c}
        stroke={HELLENIC_PALETTE.stoneLight}
        strokeWidth="0.85"
      />
      <line
        x1={c}
        y1={20}
        x2={c}
        y2={357}
        stroke={HELLENIC_PALETTE.mineralBlue}
        strokeWidth="0.9"
        strokeDasharray="3 4"
        strokeOpacity="0.65"
      />

      {/* Círculos concêntricos com raios de Fibonacci: 21, 34, 55, 89, 144 */}
      {CELESTIAL_SPHERE_RADII.map((r, idx) => (
        <circle
          key={r}
          cx={c}
          cy={c}
          r={r}
          stroke={
            idx === 4
              ? HELLENIC_PALETTE.celestialNavy
              : idx === 2 || idx === 0
                ? HELLENIC_PALETTE.bronzeAged
                : HELLENIC_PALETTE.astronomicalBlue
          }
          strokeWidth={idx === 4 ? '1.35' : idx === 3 ? '1' : '0.9'}
          strokeOpacity={idx === 4 ? '0.92' : idx === 3 ? '0.55' : '0.72'}
        />
      ))}

      {/* Três elipses inclinadas que se interceptam representando planos geométricos de observação */}
      <ellipse
        cx={c}
        cy={c}
        rx={144}
        ry={55}
        transform={`rotate(-23.5 ${c} ${c})`}
        stroke={HELLENIC_PALETTE.celestialNavy}
        strokeWidth="1.05"
        strokeOpacity="0.82"
      />
      <ellipse
        cx={c}
        cy={c}
        rx={144}
        ry={34}
        transform={`rotate(34 ${c} ${c})`}
        stroke={HELLENIC_PALETTE.bronzeAged}
        strokeWidth="1"
        strokeOpacity="0.88"
      />
      <ellipse
        cx={c}
        cy={c}
        rx={144}
        ry={89}
        transform={`rotate(13 ${c} ${c})`}
        stroke={HELLENIC_PALETTE.astronomicalBlue}
        strokeWidth="0.9"
        strokeDasharray="4 4"
        strokeOpacity="0.58"
      />

      {/* Trajetória geométrica sutilmente desviada (alusão ao clinamen) */}
      <path
        d={`M ${c} 44.5 L ${c} ${c} L 224.5 327.5`}
        stroke={HELLENIC_PALETTE.celestialNavy}
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arco sutil indicando o ângulo mínimo de declinação */}
      <path
        d={`M ${c} 243.5 A 55 55 0 0 0 202.5 241.7`}
        stroke={HELLENIC_PALETTE.terracotta}
        strokeWidth="1.25"
      />

      {/* Pontos discretos de referência nas interseções geométricas */}
      <circle cx={c} cy={44.5} r={2.6} fill={HELLENIC_PALETTE.celestialNavy} />
      <circle cx={332.5} cy={c} r={2.4} fill={HELLENIC_PALETTE.bronzeDark} />
      <circle cx={44.5} cy={c} r={2.4} fill={HELLENIC_PALETTE.bronzeDark} />
      <circle cx={277.5} cy={c} r={2.2} fill={HELLENIC_PALETTE.astronomicalBlue} />
      <circle cx={224.5} cy={327.5} r={3} fill={HELLENIC_PALETTE.terracotta} />
      <circle
        cx={c}
        cy={c}
        r={4}
        fill={HELLENIC_PALETTE.mineralWhite}
        stroke={HELLENIC_PALETTE.celestialNavy}
        strokeWidth="1.6"
      />
      <circle cx={c} cy={c} r={1.8} fill={HELLENIC_PALETTE.terracotta} />
    </svg>
  );
}

interface FibonacciSpiralDividerProps {
  className?: string;
}

/**
 * Ornamento geométrico discreto baseado no ladrilhamento de quadrados de Fibonacci (1 até 89)
 * e seus arcos de quarto de círculo (§16).
 * Estritamente decorativo para aberturas metodológicas; nunca sobreposto a gráficos científicos.
 */
export function FibonacciSpiralDivider({ className = '' }: FibonacciSpiralDividerProps) {
  const tiling = useMemo(() => buildFibonacciTiling(), []);
  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-[13px] py-[8px] select-none ${className}`}
    >
      <div className="h-px flex-1 bg-[#D8D0C0]" />
      <svg
        width={68}
        height={42}
        viewBox={`-1 -1 ${tiling.width + 2} ${tiling.height + 2}`}
        fill="none"
        focusable="false"
        className="shrink-0"
      >
        {tiling.squares.map((sq, idx) => (
          <rect
            key={`${sq.size}-${idx}`}
            x={sq.x}
            y={sq.y}
            width={sq.size}
            height={sq.size}
            stroke={HELLENIC_PALETTE.stoneLight}
            strokeWidth="0.9"
          />
        ))}
        <path
          d={tiling.spiralPath}
          stroke={HELLENIC_PALETTE.bronzeAged}
          strokeWidth="1.6"
          fill="none"
        />
      </svg>
      <div className="h-px flex-1 bg-[#D8D0C0]" />
    </div>
  );
}
