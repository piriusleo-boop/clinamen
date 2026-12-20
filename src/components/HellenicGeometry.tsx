import { useMemo } from 'react';
import {
  buildFibonacciTiling,
  buildMeanderTilePath,
  buildPlatonicSolidProjection,
  CELESTIAL_SPHERE_RADII,
  CELESTIAL_SPHERE_VIEWBOX,
  EMBLEM_RADII,
  EMBLEM_VIEWBOX,
  HELLENIC_PALETTE,
  MEANDER_UNIT_HEIGHT,
  MEANDER_UNIT_WIDTH,
  type PlatonicSolidType,
} from '../utils/hellenicGeometryMath';

interface EmblemProps {
  size?: number;
  className?: string;
}

/**
 * Emblema geométrico institucional CLINAMEN.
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
      <circle
        cx={c}
        cy={c}
        r={42}
        stroke={HELLENIC_PALETTE.bronzeAged}
        strokeWidth="1.1"
        strokeOpacity="0.88"
      />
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
        strokeWidth="1.15"
      />
      <circle
        cx={c}
        cy={c}
        r={EMBLEM_RADII[0]}
        stroke={HELLENIC_PALETTE.astronomicalBlue}
        strokeWidth="0.95"
        strokeOpacity="0.85"
      />
      <line
        x1={10.5}
        y1={c}
        x2={78.5}
        y2={c}
        stroke={HELLENIC_PALETTE.stoneLight}
        strokeWidth="0.85"
      />
      <line
        x1={c}
        y1={6}
        x2={c}
        y2={83}
        stroke={HELLENIC_PALETTE.mineralBlue}
        strokeWidth="1.05"
        strokeDasharray="2.5 2.5"
      />
      <path
        d={`M ${c} 6 L ${c} ${c} L 57.5 81`}
        stroke={HELLENIC_PALETTE.celestialNavy}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
 * Friso de meandro helênico vetorial contínuo (§7, §10).
 * Unidade modular 21 × 13 com segmentos internos em passos de Fibonacci.
 */
export function HellenicMeanderFrieze({ tiles = 48, className = '' }: MeanderProps) {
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
          strokeWidth="1.15"
          strokeLinecap="square"
          strokeLinejoin="miter"
          strokeOpacity="0.88"
        />
      </svg>
    </div>
  );
}

interface PlatonicMedallionProps {
  solid: PlatonicSolidType;
  size?: number;
  className?: string;
}

/**
 * Medalhão arquitetônico discreto de bronze contendo um dos cinco sólidos platônicos exatos (§7).
 * Construído por projeção 3D real com arestas traseiras atenuadas e arestas frontais em bronze.
 * Uso estritamente ornamental em aberturas de grandes áreas (não constitui modelo físico).
 */
export function PlatonicSolidMedallion({
  solid,
  size = 55,
  className = '',
}: PlatonicMedallionProps) {
  const projection = useMemo(
    () => buildPlatonicSolidProjection(solid, 28, 28, 17.5, 0.44, 0.62),
    [solid]
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 select-none ${className}`}
    >
      {/* Nicho circular em pedra clara com aro de bronze */}
      <circle
        cx={28}
        cy={28}
        r={26.5}
        fill="#F6F3EB"
        stroke={HELLENIC_PALETTE.stoneLight}
        strokeWidth="1"
      />
      <circle
        cx={28}
        cy={28}
        r={23.5}
        stroke={HELLENIC_PALETTE.bronzeAged}
        strokeWidth="0.9"
        strokeOpacity="0.72"
      />
      {/* Pequenos pontos cardeais geométricos no aro */}
      <circle cx={28} cy={4.5} r={1} fill={HELLENIC_PALETTE.bronzeDark} />
      <circle cx={51.5} cy={28} r={1} fill={HELLENIC_PALETTE.bronzeDark} />
      <circle cx={28} cy={51.5} r={1} fill={HELLENIC_PALETTE.bronzeDark} />
      <circle cx={4.5} cy={28} r={1} fill={HELLENIC_PALETTE.bronzeDark} />

      {/* Arestas do sólido platônico ordenadas de trás para frente */}
      {projection.edges.map((edge, idx) => (
        <line
          key={idx}
          x1={edge.x1}
          y1={edge.y1}
          x2={edge.x2}
          y2={edge.y2}
          stroke={edge.isFront ? HELLENIC_PALETTE.celestialNavy : HELLENIC_PALETTE.bronzeAged}
          strokeWidth={edge.isFront ? '1.15' : '0.75'}
          strokeOpacity={edge.isFront ? '0.92' : '0.45'}
          strokeLinecap="round"
        />
      ))}

      {/* Vértices frontais discretos em bronze */}
      {projection.vertices
        .filter((v) => v.z >= -0.05)
        .map((v, idx) => (
          <circle
            key={idx}
            cx={v.x}
            cy={v.y}
            r={1.15}
            fill={HELLENIC_PALETTE.bronzeDark}
          />
        ))}
    </svg>
  );
}

interface ObservatoryCorniceProps {
  className?: string;
}

/**
 * Transição arquitetônica de cornija e meandro entre a Rotunda Celeste e a Galeria de Leitura (§2, §10).
 */
export function ObservatoryCorniceTransition({ className = '' }: ObservatoryCorniceProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full border-t border-b border-[#D8D0C0] bg-gradient-to-b from-[#E9E3D5] via-[#F6F3EB] to-[#E9E3D5] ${className}`}
    >
      <div className="h-[3px] w-full bg-gradient-to-r from-[#D8D0C0] via-[#A38A55]/75 to-[#D8D0C0]" />
      <div className="mx-auto max-w-[1440px] px-[16px] py-[4px] sm:px-[21px] lg:px-[34px]">
        <HellenicMeanderFrieze tiles={72} className="opacity-85" />
      </div>
      <div className="h-px w-full bg-[#D8D0C0]" />
    </div>
  );
}

interface CelestialSphereProps {
  className?: string;
}

/**
 * Composição vetorial institucional de esfera celeste geométrica.
 * Mantida para uso auxiliar; a abertura principal agora utiliza a Rotunda Celeste monumental.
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
      <circle cx={c} cy={c} r={169} stroke={HELLENIC_PALETTE.stoneLight} strokeWidth="0.9" />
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
      {CELESTIAL_SPHERE_RADII.map((r, idx) => (
        <circle
          key={r}
          cx={c}
          cy={c}
          r={r}
          stroke={idx === 4 ? HELLENIC_PALETTE.celestialNavy : HELLENIC_PALETTE.bronzeAged}
          strokeWidth={idx === 4 ? '1.35' : '0.9'}
          strokeOpacity={idx === 4 ? '0.92' : '0.68'}
        />
      ))}
    </svg>
  );
}

interface FibonacciSpiralDividerProps {
  className?: string;
}

/**
 * Ornamento geométrico discreto baseado no ladrilhamento de quadrados de Fibonacci (1 até 89)
 * e seus arcos de quarto de círculo.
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
