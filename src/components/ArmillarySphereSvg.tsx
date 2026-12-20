import { useMemo } from 'react';

interface ArmillarySphereSvgProps {
  className?: string;
  motionPaused?: boolean;
  embeddedOnPlinth?: boolean;
}

/**
 * Esfera Armilar escultórica em bronze envelhecido (SVG multicamadas com oclusão frente/trás,
 * graduações geométricas, berço de bronze, base em bronze/calcário e sombra projetada no piso).
 * Serve tanto para pintura imediata quanto como fallback integral caso WebGL esteja desativado (§6, §17).
 * Obra artística contemporânea decorativa — não constitui instrumento astronômico ou reconstrução arqueológica.
 */
export function ArmillarySphereSvg({
  className = '',
  motionPaused = false,
  embeddedOnPlinth = false,
}: ArmillarySphereSvgProps) {
  const cx = 240;
  const cy = 205;
  const outerR = 148;

  // Graduações geométricas regulares no anel meridiano externo (sem signos astrológicos)
  const degreeTicks = useMemo(() => {
    return Array.from({ length: 36 }, (_, idx) => {
      const deg = idx * 10;
      const rad = (deg * Math.PI) / 180;
      const isMajor = idx % 3 === 0;
      const r1 = outerR - (isMajor ? 10 : 6);
      const r2 = outerR - 1;
      return {
        deg,
        x1: cx + Math.cos(rad) * r1,
        y1: cy + Math.sin(rad) * r1,
        x2: cx + Math.cos(rad) * r2,
        y2: cy + Math.sin(rad) * r2,
        isMajor,
      };
    });
  }, []);

  return (
    <svg
      viewBox="0 0 480 510"
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-testid="armillary-svg-fallback"
      className={`block h-auto w-full select-none ${className}`}
    >
      <defs>
        {/* Gradiente metálico de bronze envelhecido com iluminação 3 pontos (frio superior + quente refletido) */}
        <linearGradient id="bronzeMain" x1="80" y1="45" x2="395" y2="375" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6D2A2" />
          <stop offset="28%" stopColor="#B89B62" />
          <stop offset="56%" stopColor="#80683C" />
          <stop offset="82%" stopColor="#A68C56" />
          <stop offset="100%" stopColor="#5D4A28" />
        </linearGradient>

        <linearGradient id="bronzeFrontHighlight" x1="115" y1="70" x2="365" y2="335" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2E4BE" />
          <stop offset="32%" stopColor="#CFAF71" />
          <stop offset="68%" stopColor="#8D7242" />
          <stop offset="100%" stopColor="#584625" />
        </linearGradient>

        <linearGradient id="bronzeBackShadow" x1="100" y1="75" x2="375" y2="335" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#86714A" />
          <stop offset="55%" stopColor="#5C4B2C" />
          <stop offset="100%" stopColor="#3E321D" />
        </linearGradient>

        <radialGradient id="bronzeCoreSphere" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#F4E9CB" />
          <stop offset="28%" stopColor="#C4A56B" />
          <stop offset="65%" stopColor="#775F35" />
          <stop offset="100%" stopColor="#3A2D18" />
        </radialGradient>

        <linearGradient id="limestonePedestal" x1="145" y1="395" x2="335" y2="485" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAF6EC" />
          <stop offset="42%" stopColor="#E9E3D5" />
          <stop offset="80%" stopColor="#D3C9B6" />
          <stop offset="100%" stopColor="#B8AD99" />
        </linearGradient>

        <radialGradient id="floorCastShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#192E40" stopOpacity="0.34" />
          <stop offset="58%" stopColor="#252A2D" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#252A2D" stopOpacity="0" />
        </radialGradient>

        {/* Clip para separar claramente as metades traseira e frontal dos anéis */}
        <clipPath id="armillaryUpperBack">
          <rect x="0" y="0" width="480" height="205" />
        </clipPath>
        <clipPath id="armillaryLowerFront">
          <rect x="0" y="205" width="480" height="220" />
        </clipPath>
      </defs>

      {/* Sombra projetada sobre o pedestal ou piso */}
      <ellipse
        cx={cx + 6}
        cy={embeddedOnPlinth ? 446 : 472}
        rx={embeddedOnPlinth ? 96 : 138}
        ry={embeddedOnPlinth ? 15 : 22}
        fill="url(#floorCastShadow)"
      />

      {/* Base de apoio: colar de bronze direto sobre o pedestal da Rotunda (desktop) ou pedestal escalonado em calcário (mobile) */}
      <g>
        {embeddedOnPlinth ? (
          <>
            <ellipse
              cx={cx}
              cy={442}
              rx={74}
              ry={13}
              fill="url(#bronzeBackShadow)"
              stroke="#4A3A1E"
              strokeWidth="1.1"
            />
            <ellipse
              cx={cx}
              cy={435}
              rx={64}
              ry={10.5}
              fill="url(#bronzeMain)"
              stroke="#4E3D1F"
              strokeWidth="1"
            />
            <ellipse
              cx={cx}
              cy={430}
              rx={48}
              ry={7.5}
              fill="url(#bronzeFrontHighlight)"
              stroke="#5D4A28"
              strokeWidth="0.9"
            />
          </>
        ) : (
          <>
            <path
              d="M 134 468 L 346 468 L 336 452 L 144 452 Z"
              fill="url(#limestonePedestal)"
              stroke="#BCAE96"
              strokeWidth="1"
            />
            <path
              d="M 154 452 L 326 452 L 318 434 L 162 434 Z"
              fill="url(#limestonePedestal)"
              stroke="#C2B59F"
              strokeWidth="1"
            />
            <rect x="166" y="429" width="148" height="5" fill="url(#bronzeMain)" />
          </>
        )}
        {/* Haste torneada em bronze envelhecido */}
        <path
          d="M 218 429 C 221 412, 224 398, 228 382 L 252 382 C 256 398, 259 412, 262 429 Z"
          fill="url(#bronzeMain)"
          stroke="#5D4A28"
          strokeWidth="1"
        />
        <ellipse cx={cx} cy={383} rx={18} ry={5.5} fill="url(#bronzeFrontHighlight)" stroke="#5D4A28" strokeWidth="0.9" />
        <ellipse cx={cx} cy={427} rx={26} ry={6.5} fill="url(#bronzeFrontHighlight)" stroke="#5D4A28" strokeWidth="0.9" />
      </g>

      {/* Berço semicircular de sustentação em bronze */}
      <path
        d="M 102 252 A 148 148 0 0 0 378 252"
        stroke="url(#bronzeMain)"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 102 252 A 148 148 0 0 0 378 252"
        stroke="#E6D2A2"
        strokeWidth="1.6"
        strokeOpacity="0.65"
        fill="none"
      />
      <circle cx={102} cy={252} r={6} fill="url(#bronzeFrontHighlight)" stroke="#5D4A28" strokeWidth="1" />
      <circle cx={378} cy={252} r={6} fill="url(#bronzeFrontHighlight)" stroke="#5D4A28" strokeWidth="1" />

      {/* ===== CAMADA TRASEIRA DOS ANÉIS (oclusão real atrás do núcleo) ===== */}
      <g clipPath="url(#armillaryUpperBack)">
        {/* Anel horizontal traseiro */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={144}
          ry={42}
          stroke="url(#bronzeBackShadow)"
          strokeWidth="9"
          fill="none"
        />
        {/* Faixa eclíptica traseira inclinada */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={136}
          ry={52}
          transform={`rotate(-23.5 ${cx} ${cy})`}
          stroke="url(#bronzeBackShadow)"
          strokeWidth="14"
          fill="none"
        />
        {/* Anel coluro inclinado traseiro */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={84}
          ry={136}
          transform={`rotate(24 ${cx} ${cy})`}
          stroke="url(#bronzeBackShadow)"
          strokeWidth="6.5"
          fill="none"
        />
        {/* Anel interno de equilíbrio traseiro */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={106}
          ry={38}
          transform={`rotate(14 ${cx} ${cy})`}
          stroke="url(#bronzeBackShadow)"
          strokeWidth="5"
          fill="none"
        />
      </g>

      {/* ===== EIXO POLAR INCLINADO E ESFERA CENTRAL DE BRONZE ===== */}
      <g transform={`rotate(23.5 ${cx} ${cy})`}>
        <line
          x1={cx}
          y1={cy - 166}
          x2={cx}
          y2={cy + 166}
          stroke="url(#bronzeMain)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <line
          x1={cx - 1.2}
          y1={cy - 164}
          x2={cx - 1.2}
          y2={cy + 164}
          stroke="#F2E4BE"
          strokeWidth="1.1"
          strokeOpacity="0.6"
        />
        {/* Remates torneados nos polos */}
        <circle cx={cx} cy={cy - 164} r={6.5} fill="url(#bronzeFrontHighlight)" stroke="#5D4A28" strokeWidth="1" />
        <circle cx={cx} cy={cy + 164} r={5.5} fill="url(#bronzeMain)" stroke="#5D4A28" strokeWidth="1" />
        <circle cx={cx} cy={cy - 148} r={4.2} fill="#D6BD84" stroke="#5D4A28" strokeWidth="0.9" />
        <circle cx={cx} cy={cy + 148} r={4.2} fill="#D6BD84" stroke="#5D4A28" strokeWidth="0.9" />
      </g>

      {/* Pequena esfera central escultórica com brilho especular */}
      <circle cx={cx} cy={cy} r={22} fill="url(#bronzeCoreSphere)" stroke="#5D4A28" strokeWidth="1.2" />
      <ellipse
        cx={cx}
        cy={cy}
        rx={22}
        ry={6.5}
        transform={`rotate(-23.5 ${cx} ${cy})`}
        stroke="#E6D2A2"
        strokeWidth="1.2"
        strokeOpacity="0.7"
      />

      {/* ===== CAMADA FRONTAL DOS ANÉIS (passando à frente da esfera central) ===== */}
      <g clipPath="url(#armillaryLowerFront)">
        {/* Anel coluro frontal */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={84}
          ry={136}
          transform={`rotate(24 ${cx} ${cy})`}
          stroke="url(#bronzeMain)"
          strokeWidth="7.5"
          fill="none"
        />
        {/* Anel interno levemente inclinado */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={106}
          ry={38}
          transform={`rotate(14 ${cx} ${cy})`}
          stroke="url(#bronzeFrontHighlight)"
          strokeWidth="5.8"
          fill="none"
          className={motionPaused ? '' : 'armillary-ambient-ring'}
        />
        {/* Faixa eclíptica frontal larga com filete dourado luminoso */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={136}
          ry={52}
          transform={`rotate(-23.5 ${cx} ${cy})`}
          stroke="url(#bronzeFrontHighlight)"
          strokeWidth="15"
          fill="none"
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx={136}
          ry={52}
          transform={`rotate(-23.5 ${cx} ${cy})`}
          stroke="#F5EAC9"
          strokeWidth="1.4"
          strokeOpacity="0.78"
          strokeDasharray="6 10"
          fill="none"
        />
        {/* Anel horizontal frontal */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={144}
          ry={42}
          stroke="url(#bronzeFrontHighlight)"
          strokeWidth="10"
          fill="none"
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx={144}
          ry={42}
          stroke="#F5EAC9"
          strokeWidth="1.2"
          strokeOpacity="0.6"
          fill="none"
        />
      </g>

      {/* ===== ANEL MERIDIANO EXTERNO ESPESSO COM GRADUAÇÕES GEOMÉTRICAS ===== */}
      <circle
        cx={cx}
        cy={cy}
        r={outerR}
        stroke="url(#bronzeMain)"
        strokeWidth="13"
        fill="none"
      />
      <circle
        cx={cx}
        cy={cy}
        r={outerR + 5.2}
        stroke="#5D4A28"
        strokeWidth="1.1"
        strokeOpacity="0.78"
        fill="none"
      />
      <circle
        cx={cx}
        cy={cy}
        r={outerR - 5.2}
        stroke="#F4E7C3"
        strokeWidth="1.35"
        strokeOpacity="0.78"
        fill="none"
      />

      {/* Traços finos de graduação geométrica */}
      {degreeTicks.map((t) => (
        <line
          key={t.deg}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.isMajor ? '#4E3D1F' : '#6A542D'}
          strokeWidth={t.isMajor ? '1.35' : '0.85'}
          strokeOpacity={t.isMajor ? '0.88' : '0.62'}
        />
      ))}

      {/* Remate superior em bronze */}
      <circle cx={cx} cy={cy - outerR - 8} r={7.5} fill="url(#bronzeFrontHighlight)" stroke="#5D4A28" strokeWidth="1" />
      <circle cx={cx} cy={cy - outerR - 8} r={3} fill="#F6F3EB" fillOpacity="0.75" />
    </svg>
  );
}
