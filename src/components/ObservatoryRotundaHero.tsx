import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { EpistemicMeta } from './EpistemicMeta';
import { ArmillarySphereSvg } from './ArmillarySphereSvg';
import { ObservatoryCorniceTransition } from './HellenicGeometry';
import {
  buildPerspectiveFibonacciFloorInlay,
  generateDeterministicStarfield,
} from '../utils/hellenicGeometryMath';
import { READING_TRAIL } from '../data/auditAndGlossaryData';
import rotundaDesktopImg from '../assets/images/observatory_rotunda_desktop_1797731286482.jpg';
import rotundaMobileImg from '../assets/images/observatory_rotunda_mobile_1797731284477.jpg';

const LazyArmillarySphere3D = lazy(() =>
  import('./ArmillarySphere3D').then((m) => ({ default: m.ArmillarySphere3D }))
);

interface ObservatoryRotundaHeroProps {
  visitedCount: number;
  progressPct: number;
  onNavigateHash: (hash: string) => void;
}

/**
 * Abertura monumental em cena arquitetônica integrada — ROTUNDA CELESTE (§1–§6, §14–§17).
 * - Desktop: cena panorâmica de largura total com cúpula em caixotões, óculo aberto para o firmamento
 *   profundo (#071321), colunatas jônicas em camadas, arcos de aduelas, piso geométrico com incrustado
 *   perspectivo de Fibonacci em bronze e Esfera Armilar 3D escultórica em bronze envelhecido (com fallback
 *   SVG equivalente imediato se WebGL estiver indisponível).
 * - Mobile: recomposição arquitetônica dedicada (óculo/arco superior -> CLINAMEN monumental -> subtítulo
 *   e tese -> enquadramento compacto da esfera armilar sobre o piso geométrico -> ações -> leitura).
 * - Obra artística contemporânea; não constitui reconstrução arqueológica nem modelo astronômico real.
 */
export function ObservatoryRotundaHero({
  visitedCount,
  progressPct,
  onNavigateHash,
}: ObservatoryRotundaHeroProps) {
  const [motionPaused, setMotionPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [webglDisabledOrFailed, setWebglDisabledOrFailed] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setPrefersReducedMotion(mqMotion.matches);
    syncMotion();
    mqMotion.addEventListener('change', syncMotion);

    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const syncDesktop = () => setIsDesktopViewport(mqDesktop.matches);
    syncDesktop();
    mqDesktop.addEventListener('change', syncDesktop);

    return () => {
      mqMotion.removeEventListener('change', syncMotion);
      mqDesktop.removeEventListener('change', syncDesktop);
    };
  }, []);

  const effectivePaused = motionPaused || prefersReducedMotion;

  // Paralaxe mínima e contida apenas sobre a camada arquitetônica de fundo (nunca desloca texto/botões)
  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (effectivePaused || !isDesktopViewport || !heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      setParallaxOffset({
        x: Number((-nx * 6).toFixed(2)),
        y: Number((-ny * 4).toFixed(2)),
      });
    },
    [effectivePaused, isDesktopViewport]
  );

  const handlePointerLeave = useCallback(() => {
    setParallaxOffset({ x: 0, y: 0 });
  }, []);

  const handleWebglReady = useCallback(() => {
    setWebglReady(true);
  }, []);

  const handleWebglFallback = useCallback(() => {
    setWebglDisabledOrFailed(true);
    setWebglReady(false);
  }, []);

  // Incrustado geométrico de Fibonacci calculado primeiro no plano 144×89 e projetado em perspectiva estritamente sobre o piso (§7)
  const desktopFloorInlay = useMemo(
    () =>
      buildPerspectiveFibonacciFloorInlay(
        {
          centerX: 1028,
          topY: 738,
          bottomY: 814,
          topWidth: 460,
          bottomWidth: 760,
          depthRatio: 2.65,
        },
        14
      ),
    []
  );

  const mobileFloorInlay = useMemo(
    () =>
      buildPerspectiveFibonacciFloorInlay(
        {
          centerX: 200,
          topY: 168,
          bottomY: 238,
          topWidth: 165,
          bottomWidth: 340,
          depthRatio: 2.25,
        },
        12
      ),
    []
  );

  // Estrelas sutis determinísticas (semente fixa) alinhadas estritamente à abertura escura do óculo (§4, §15)
  const desktopOculusStars = useMemo(
    () => generateDeterministicStarfield(28, 1032, 138, 86, 48, 1013421),
    []
  );
  const mobileOculusStars = useMemo(
    () => generateDeterministicStarfield(20, 200, 62, 54, 34, 1013421),
    []
  );

  return (
    <section
      ref={heroRef}
      aria-label="Observatório Greco-Romano — Apresentação científica"
      data-motion-paused={effectivePaused ? 'true' : 'false'}
      data-webgl-active={webglReady && !webglDisabledOrFailed ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full overflow-x-clip bg-[#F6F3EB]"
    >
      {/* ===================== DESKTOP: ROTUNDA CELESTE PANORÂMICA (>= lg) ===================== */}
      <div className="relative hidden w-full overflow-hidden lg:block lg:min-h-[min(86vh,830px)]">
        {/* Camada 1: Arquitetura monumental da Rotunda (cúpula em caixotões, óculo estrelado, colunatas jônicas, arcos e pedestal) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none overflow-hidden"
          style={{
            transform: effectivePaused
              ? 'none'
              : `translate3d(${parallaxOffset.x}px, ${parallaxOffset.y}px, 0) scale(1.015)`,
            transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <img
            src={rotundaDesktopImg}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[70%_28%]"
          />

          {/* Plano luminoso contínuo em mármore claro à esquerda para leitura editorial sem cartão flutuante (§3, §4) */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(246, 243, 235, 0.98) 0%, rgba(246, 243, 235, 0.94) 36%, rgba(246, 243, 235, 0.72) 48%, rgba(246, 243, 235, 0.14) 58%, rgba(246, 243, 235, 0) 68%)',
            }}
          />

          {/* Suavização inferior integrando o piso de mármore à cornija de transição */}
          <div
            className="absolute inset-x-0 bottom-0 h-[72px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(246, 243, 235, 0) 0%, rgba(233, 227, 213, 0.75) 100%)',
            }}
          />
        </div>

        {/* Camada 2: Cintilação estelar discreta no óculo + Incrustado perspectivo de Fibonacci no piso de mármore (§7) */}
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
        >
          {/* Estrelas sutis com semente fixa estritamente dentro da abertura do óculo */}
          <g>
            {desktopOculusStars.map((star) => (
              <circle
                key={star.id}
                cx={star.x}
                cy={star.y}
                r={star.r}
                fill={star.tint}
                opacity={star.opacity}
                className={star.twinkle && !effectivePaused ? 'oculus-star-twinkle' : undefined}
                style={
                  star.twinkle && !effectivePaused
                    ? { animationDelay: `${star.delaySec}s` }
                    : undefined
                }
              />
            ))}
          </g>

          {/* Incrustado geométrico monumental de Fibonacci em bronze projetado em perspectiva sobre o piso (nunca cruza o texto) */}
          <g opacity="0.74">
            <polygon
              points={desktopFloorInlay.outerFramePolygon}
              fill="rgba(163, 138, 85, 0.05)"
              stroke="#A38A55"
              strokeWidth="1.25"
              strokeOpacity="0.58"
            />
            {desktopFloorInlay.squarePolygons.map((pts, idx) => (
              <polygon
                key={idx}
                points={pts}
                fill="none"
                stroke="#A38A55"
                strokeWidth="0.9"
                strokeOpacity="0.46"
              />
            ))}
            <path
              d={desktopFloorInlay.spiralPath}
              stroke="#80683C"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeOpacity="0.72"
            />
          </g>
        </svg>

        {/* Camada 3: Esfera Armilar escultórica em bronze envelhecido ancorada sobre o pedestal circular da Rotunda */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[9.5%] bottom-[3.5%] z-10 h-[63%] w-[36%] max-w-[485px] min-w-[350px] select-none xl:right-[11%] xl:w-[33%]"
        >
          {/* Fallback SVG sempre presente até WebGL confirmar primeiro quadro ou se WebGL falhar */}
          <div
            className={`absolute inset-0 flex items-end justify-center transition-opacity duration-300 ${
              webglReady && !webglDisabledOrFailed ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <ArmillarySphereSvg
              motionPaused={effectivePaused}
              embeddedOnPlinth
              className="max-h-full w-auto max-w-full"
            />
          </div>

          {/* Esfera Armilar 3D em Three.js montada progressivamente apenas em desktop */}
          {isDesktopViewport && !webglDisabledOrFailed ? (
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${
                webglReady ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Suspense fallback={null}>
                <LazyArmillarySphere3D
                  motionPaused={motionPaused}
                  prefersReducedMotion={prefersReducedMotion}
                  onReady={handleWebglReady}
                  onFallback={handleWebglFallback}
                />
              </Suspense>
            </div>
          ) : null}
        </div>

        {/* Camada 4: Plano de leitura arquitetônico em HTML nítido (8%–50% da largura, nunca colide com a esfera) */}
        <div className="relative z-20 mx-auto flex min-h-[min(86vh,830px)] max-w-[1440px] flex-col justify-center px-[34px] py-[44px] xl:px-[55px]">
          <div className="w-full max-w-[54%] space-y-[21px] xl:max-w-[50%]">
            <div className="flex items-center gap-[13px]">
              <span className="h-px w-[34px] bg-[#A38A55]" aria-hidden="true" />
              <p className="text-xs font-semibold tracking-[0.08em] text-[#29465B]">
                Estudo científico, formalização matemática e laboratórios analíticos
              </p>
            </div>

            {/* Título monumental CLINAMEN separado visualmente do subtítulo completo em h1 semântico (§3, §9) */}
            <h1 className="text-[#192E40]">
              <span className="block font-serif text-[clamp(4.5rem,7.8vw,8.25rem)] font-semibold leading-[0.88] tracking-[0.12em] text-[#192E40]">
                CLINAMEN
              </span>
              <span className="mt-[16px] block font-serif text-[26px] font-semibold leading-[1.2] tracking-tight text-[#29465B] xl:text-[32px]">
                Terapêutica epistemológica do confundimento na avaliação de políticas públicas e sociais
              </span>
            </h1>

            <p className="prose-measure text-[15.5px] leading-[1.72] text-[#252A2D] xl:text-[16.5px]">
              Sem identificação causal, associação observacional não autoriza decisão pública; e sem
              distinção rigorosa entre confundimento, erro de instrumento e colisão, o juízo causal
              permanece prematuro. Reconstrução crítica dos seis livros de <em>De rerum natura</em>, de
              Lucrécio, articulada à formalização matemática e estatística, a laboratórios analíticos
              e ao estudo de caso das Práticas Integrativas e Complementares em Saúde (PICS).
            </p>

            <EpistemicMeta
              state="OBSERVADO"
              genealogy="Base documental reunida para estudo (sete fontes principais)"
              extra="Situação da análise: Análise incompleta · Revisão humana indispensável"
            />

            {/* Ações principais e secundárias preservadas integralmente */}
            <div className="space-y-[10px] pt-[5px]">
              <div className="flex flex-wrap items-center gap-[8px]">
                <button
                  type="button"
                  onClick={() => onNavigateHash('#cap-0')}
                  className="border border-[#192E40] bg-[#192E40] px-[21px] py-[11px] text-xs font-semibold text-[#FFFEFA] shadow-xs transition-colors duration-150 hover:bg-[#29465B] whitespace-nowrap shrink-0"
                >
                  Iniciar leitura em Fundamentos
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHash('#labs')}
                  className="border border-[#A38A55] bg-[#FFFEFA] px-[16px] py-[11px] text-xs font-semibold text-[#192E40] transition-colors duration-150 hover:border-[#192E40] hover:bg-[#E9E3D5] whitespace-nowrap shrink-0"
                >
                  Abrir laboratórios
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-[8px]">
                <button
                  type="button"
                  onClick={() => onNavigateHash('#clinamen')}
                  className="border border-[#D8D0C0] bg-[#FFFEFA]/95 px-[13px] py-[8px] text-xs font-medium text-[#192E40] transition-colors duration-150 hover:border-[#192E40] hover:bg-[#E9E3D5] whitespace-nowrap shrink-0"
                >
                  Terapêutica do confundimento
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHash('#estudo-pics')}
                  className="border border-[#D8D0C0] bg-[#FFFEFA]/95 px-[13px] py-[8px] text-xs font-medium text-[#192E40] transition-colors duration-150 hover:border-[#192E40] hover:bg-[#E9E3D5] whitespace-nowrap shrink-0"
                >
                  Estudo de caso das PICS
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHash('#pramana')}
                  className="border border-[#D8D0C0] bg-[#FFFEFA]/95 px-[13px] py-[8px] text-xs font-medium text-[#29465B] transition-colors duration-150 hover:border-[#192E40] hover:bg-[#E9E3D5] whitespace-nowrap shrink-0"
                >
                  Formalização matemática e estatística
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHash('#auditoria')}
                  className="border border-[#D8D0C0] bg-[#FFFEFA]/95 px-[13px] py-[8px] text-xs font-medium text-[#252A2D] transition-colors duration-150 hover:border-[#80683C] hover:bg-[#E9E3D5] whitespace-nowrap shrink-0"
                >
                  Evidências e validação científica
                </button>
              </div>
            </div>
          </div>

          {/* Controle acessível discreto de pausa de movimento ambiente (§15) */}
          <div className="pointer-events-auto absolute right-[21px] bottom-[21px] z-30">
            <button
              type="button"
              data-testid="motion-toggle"
              onClick={() => setMotionPaused((prev) => !prev)}
              aria-pressed={effectivePaused}
              disabled={prefersReducedMotion}
              title={
                prefersReducedMotion
                  ? 'Movimento ambiente desativado pela preferência do sistema (prefers-reduced-motion)'
                  : effectivePaused
                    ? 'Retomar rotação lenta da esfera armilar e cintilação discreta'
                    : 'Pausar rotação lenta da esfera armilar e cintilação discreta'
              }
              className="inline-flex items-center gap-[6px] border border-[#D8D0C0] bg-[#FFFEFA]/95 px-[13px] py-[7px] text-[11px] font-medium text-[#192E40] transition-colors hover:border-[#192E40] hover:bg-[#E9E3D5] disabled:cursor-not-allowed disabled:opacity-75"
            >
              {effectivePaused ? (
                <Play className="h-3.5 w-3.5 text-[#80683C]" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-[#80683C]" aria-hidden="true" />
              )}
              <span>
                {prefersReducedMotion
                  ? 'Movimento reduzido ativo'
                  : effectivePaused
                    ? 'Retomar movimento'
                    : 'Pausar movimento'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================== MOBILE: RECOMPOSIÇÃO ARQUITETÔNICA DEDICADA (< lg, §16) ===================== */}
      <div className="lg:hidden">
        {/* 1. Óculo celeste e cúpula em caixotões compactos no topo (nunca uma tela inteira vazia antes do texto) */}
        <div className="relative h-[196px] w-full overflow-hidden border-b border-[#D8D0C0] bg-[#071321] sm:h-[240px]">
          <img
            src={rotundaMobileImg}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[50%_12%]"
          />
          <svg
            viewBox="0 0 400 180"
            preserveAspectRatio="xMidYMin slice"
            fill="none"
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {mobileOculusStars.map((star) => (
              <circle
                key={star.id}
                cx={star.x}
                cy={star.y}
                r={star.r}
                fill={star.tint}
                opacity={star.opacity}
                className={star.twinkle && !effectivePaused ? 'oculus-star-twinkle' : undefined}
              />
            ))}
          </svg>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(246, 243, 235, 0) 0%, rgba(246, 243, 235, 1) 100%)',
            }}
          />
        </div>

        {/* 2. Título monumental CLINAMEN, subtítulo e tese sobre plano calmo de mármore claro */}
        <div className="mx-auto max-w-[1440px] px-[16px] pt-[13px] pb-[21px] sm:px-[21px]">
          <div className="space-y-[16px]">
            <div className="flex items-center gap-[10px]">
              <span className="h-px w-[24px] bg-[#A38A55]" aria-hidden="true" />
              <p className="text-[11px] font-semibold tracking-[0.06em] text-[#29465B]">
                Estudo científico, formalização matemática e laboratórios analíticos
              </p>
            </div>

            <h1 className="text-[#192E40]">
              <span className="block font-serif text-[clamp(2.75rem,12.5vw,4.25rem)] font-semibold leading-[0.94] tracking-[0.1em] text-[#192E40]">
                CLINAMEN
              </span>
              <span className="mt-[10px] block font-serif text-[21px] font-semibold leading-[1.24] tracking-tight text-[#29465B] sm:text-[26px]">
                Terapêutica epistemológica do confundimento na avaliação de políticas públicas e sociais
              </span>
            </h1>

            <p className="prose-measure text-[15px] leading-[1.7] text-[#252A2D]">
              Sem identificação causal, associação observacional não autoriza decisão pública; e sem
              distinção rigorosa entre confundimento, erro de instrumento e colisão, o juízo causal
              permanece prematuro. Reconstrução crítica dos seis livros de <em>De rerum natura</em>, de
              Lucrécio, articulada à formalização matemática e estatística, a laboratórios analíticos
              e ao estudo de caso das Práticas Integrativas e Complementares em Saúde (PICS).
            </p>

            <EpistemicMeta
              state="OBSERVADO"
              genealogy="Base documental reunida para estudo (sete fontes principais)"
              extra="Situação da análise: Análise incompleta · Revisão humana indispensável"
            />
          </div>

          {/* 3. Enquadramento compacto da Esfera Armilar sobre o piso geométrico de Fibonacci */}
          <div className="relative my-[21px] overflow-hidden border border-[#D8D0C0] bg-[#E9E3D5]/55">
            <img
              src={rotundaMobileImg}
              alt=""
              referrerPolicy="no-referrer"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-60"
            />
            <svg
              viewBox="0 0 400 250"
              preserveAspectRatio="xMidYMax slice"
              fill="none"
              aria-hidden="true"
              focusable="false"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <g opacity="0.72">
                <polygon
                  points={mobileFloorInlay.outerFramePolygon}
                  fill="rgba(163, 138, 85, 0.06)"
                  stroke="#A38A55"
                  strokeWidth="1"
                />
                {mobileFloorInlay.squarePolygons.map((pts, idx) => (
                  <polygon
                    key={idx}
                    points={pts}
                    fill="none"
                    stroke="#A38A55"
                    strokeWidth="0.75"
                    strokeOpacity="0.48"
                  />
                ))}
                <path
                  d={mobileFloorInlay.spiralPath}
                  stroke="#80683C"
                  strokeWidth="1.6"
                  strokeOpacity="0.75"
                />
              </g>
            </svg>
            <div className="relative z-10 mx-auto flex max-w-[235px] items-center justify-center py-[13px]">
              <ArmillarySphereSvg motionPaused={effectivePaused} />
            </div>
            <button
              type="button"
              data-testid="motion-toggle-mobile"
              onClick={() => setMotionPaused((prev) => !prev)}
              aria-pressed={effectivePaused}
              disabled={prefersReducedMotion}
              className="absolute right-[10px] bottom-[10px] z-20 inline-flex min-h-[36px] items-center gap-[5px] border border-[#D8D0C0] bg-[#FFFEFA]/95 px-[10px] py-[6px] text-[11px] font-medium text-[#192E40]"
            >
              {effectivePaused ? (
                <Play className="h-3 w-3 text-[#80683C]" aria-hidden="true" />
              ) : (
                <Pause className="h-3 w-3 text-[#80683C]" aria-hidden="true" />
              )}
              <span>{effectivePaused ? 'Retomar' : 'Pausar'}</span>
            </button>
          </div>

          {/* 4. Ações completas acessíveis ao toque (>= 44px) */}
          <div className="grid gap-[8px] sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onNavigateHash('#cap-0')}
              className="min-h-[44px] border border-[#192E40] bg-[#192E40] px-[16px] py-[11px] text-xs font-semibold text-[#FFFEFA] transition-colors hover:bg-[#29465B]"
            >
              Iniciar leitura em Fundamentos
            </button>
            <button
              type="button"
              onClick={() => onNavigateHash('#labs')}
              className="min-h-[44px] border border-[#A38A55] bg-[#FFFEFA] px-[14px] py-[11px] text-xs font-semibold text-[#192E40] transition-colors hover:bg-[#E9E3D5]"
            >
              Abrir laboratórios
            </button>
            <button
              type="button"
              onClick={() => onNavigateHash('#clinamen')}
              className="min-h-[44px] border border-[#D8D0C0] bg-[#FFFEFA] px-[14px] py-[10px] text-xs font-medium text-[#192E40] transition-colors hover:bg-[#E9E3D5]"
            >
              Terapêutica do confundimento
            </button>
            <button
              type="button"
              onClick={() => onNavigateHash('#estudo-pics')}
              className="min-h-[44px] border border-[#D8D0C0] bg-[#FFFEFA] px-[14px] py-[10px] text-xs font-medium text-[#192E40] transition-colors hover:bg-[#E9E3D5]"
            >
              Estudo de caso das PICS
            </button>
            <button
              type="button"
              onClick={() => onNavigateHash('#pramana')}
              className="min-h-[44px] border border-[#D8D0C0] bg-[#FFFEFA] px-[14px] py-[10px] text-xs font-medium text-[#29465B] transition-colors hover:bg-[#E9E3D5]"
            >
              Formalização matemática e estatística
            </button>
            <button
              type="button"
              onClick={() => onNavigateHash('#auditoria')}
              className="min-h-[44px] border border-[#D8D0C0] bg-[#FFFEFA] px-[14px] py-[10px] text-xs font-medium text-[#252A2D] transition-colors hover:bg-[#E9E3D5]"
            >
              Evidências e validação científica
            </button>
          </div>
        </div>
      </div>

      {/* ===================== TRANSIÇÃO DE CORNIJA E QUADRO SINTÉTICO DO ESCOPO ===================== */}
      <ObservatoryCorniceTransition />

      <div className="bg-[#F6F3EB]">
        <div className="mx-auto max-w-[1440px] px-[16px] py-[26px] sm:px-[21px] lg:px-[34px] lg:py-[34px]">
          <div className="grid gap-px border border-[#D8D0C0] border-t-2 border-t-[#A38A55] bg-[#D8D0C0] sm:grid-cols-3">
            <div className="bg-[#FFFEFA] p-[21px]">
              <div className="text-xs font-medium text-[#52616A]">
                Base filosófica e documental
              </div>
              <div className="mt-[5px] font-serif text-[26px] font-semibold text-[#192E40] tabular-nums leading-tight">
                6 livros · 101 tópicos
              </div>
              <p className="mt-[8px] text-xs leading-relaxed text-[#52616A]">
                Separação rigorosa entre texto original de Lucrécio, contexto histórico, interpretação epistemológica, aplicação metodológica e formalização matemática.
              </p>
            </div>

            <div className="bg-[#FFFEFA] p-[21px]">
              <div className="text-xs font-medium text-[#52616A]">
                Instrumentos de cálculo e verificação
              </div>
              <div className="mt-[5px] font-serif text-[26px] font-semibold text-[#192E40] tabular-nums leading-tight">
                11 laboratórios analíticos
              </div>
              <p className="mt-[8px] text-xs leading-relaxed text-[#52616A]">
                Diagramas causais, paradoxo de Simpson, modelos alternativos, curva de confusão, detecção de observações atípicas, entropia, efeito causal, avaliação econômica e PICS.
              </p>
            </div>

            <div className="bg-[#FFFEFA] p-[21px]">
              <div className="text-xs font-medium text-[#52616A]">
                Critério de prudência científica
              </div>
              <div className="mt-[5px] font-serif text-[26px] font-semibold text-[#8A4935] leading-tight">
                Análise incompleta
              </div>
              <p className="mt-[8px] text-xs leading-relaxed text-[#52616A]">
                Não concluir sem evidências suficientes: hipóteses ainda não testadas e fontes pendentes permanecem explicitamente declaradas para revisão humana.
              </p>
            </div>
          </div>

          {/* Barra compacta móvel (< lg) para acompanhamento do percurso de leitura */}
          <div className="mt-[21px] border border-[#D8D0C0] bg-[#FFFEFA] p-[13px] lg:hidden">
            <div className="flex items-center justify-between gap-2 text-xs text-[#252A2D]">
              <span className="font-medium text-[#192E40]">Percurso de leitura</span>
              <span className="text-[#52616A] tabular-nums">
                {visitedCount} de {READING_TRAIL.length} seções consultadas ({progressPct}%)
              </span>
            </div>
            <div className="mt-[8px] h-[5px] w-full bg-[#E9E3D5]" aria-hidden="true">
              <div
                className="h-full bg-[#192E40] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
