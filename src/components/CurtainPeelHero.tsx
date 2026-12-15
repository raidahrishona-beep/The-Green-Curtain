import { useRef, useState, useCallback, type PointerEvent, type KeyboardEvent } from 'react';
import { MoveHorizontal, Eye, Layers, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { HERO_METRICS, IMAGE_PATHS } from '../data/energyData';
import { SafeImage } from './SafeImage';

interface StageMarker {
  id: string;
  x: number;
  y: number;
  cleanLabel: string;
  cleanDetail: string;
  dirtyLabel: string;
  dirtyDetail: string;
}

const STAGE_MARKERS: StageMarker[] = [
  {
    id: 'turbines',
    x: 24,
    y: 34,
    cleanLabel: 'Wind Turbines',
    cleanDetail: 'Clean spinning silhouette on the ridge',
    dirtyLabel: 'Coal-Forged Steel & Smelters',
    dirtyDetail: '220 tons of coking coal per 3 MW tower',
  },
  {
    id: 'panels',
    x: 49,
    y: 56,
    cleanLabel: 'Solar Meadow',
    cleanDetail: 'Zero-smoke sunlight harvesting',
    dirtyLabel: 'Open-Pit Ore Extraction',
    dirtyDetail: 'Quartz, copper & silver mined with diesel',
  },
  {
    id: 'ev',
    x: 68,
    y: 74,
    cleanLabel: 'Zero-Tailpipe EV',
    cleanDetail: 'Silent drive down a green road',
    dirtyLabel: 'Diesel Haul Trucks',
    dirtyDetail: '500,000 lbs of earth moved per battery pack',
  },
];

export function CurtainPeelHero() {
  // curtainPos = percentage of image showing the CLEAN facade (0 = full industrial reality, 100 = full clean brochure)
  const [curtainPos, setCurtainPos] = useState<number>(52);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, Math.round(rawPct)));
    setCurtainPos(clamped);
  }, []);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setCurtainPos((prev) => Math.max(0, prev - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setCurtainPos((prev) => Math.min(100, prev + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setCurtainPos(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setCurtainPos(100);
    }
  };

  const revealedRealityPct = 100 - curtainPos;

  return (
    <section id="curtain" className="pt-8 pb-16 sm:pt-12 sm:pb-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Editorial Intro Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end pb-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[#475650]">
              01. Interactive Investigation <span aria-hidden="true" className="mx-1.5">·</span> Energy Supply Chains
            </p>
            <h1
              className="mt-3 font-display text-4xl font-bold tracking-tight text-[#111916] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Clean energy still runs on unclean sources.
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pl-6">
            <p className="text-base leading-relaxed text-[#3E4C46]">
              Solar panels, wind turbines, and EVs cut emissions once running—but building, mining, and backing them up still depends heavily on coal, oil, and natural gas. Drag the curtain below to peel back the brochure.
            </p>

            {/* Quick Curtain Presets — Interactive Segmented Control */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <div
                className="inline-flex items-center rounded-lg bg-[#E6EEE9] p-1"
                role="group"
                aria-label="Curtain reveal presets"
              >
                <button
                  type="button"
                  onClick={() => setCurtainPos(92)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    curtainPos >= 80
                      ? 'bg-white text-[#111916] shadow-xs'
                      : 'text-[#475650] hover:text-[#111916]'
                  }`}
                >
                  Brochure View
                </button>
                <button
                  type="button"
                  onClick={() => setCurtainPos(50)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    curtainPos > 20 && curtainPos < 80
                      ? 'bg-white text-[#111916] shadow-xs'
                      : 'text-[#475650] hover:text-[#111916]'
                  }`}
                >
                  Split Reality
                </button>
                <button
                  type="button"
                  onClick={() => setCurtainPos(8)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    curtainPos <= 20
                      ? 'bg-[#151918] text-white shadow-xs'
                      : 'text-[#475650] hover:text-[#111916]'
                  }`}
                >
                  Peel Completely
                </button>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#475650] ml-1">
                {revealedRealityPct}% fossil layer exposed
              </span>
            </div>
          </div>
        </div>

        {/* Dominant Focal Anchor: Tactile Before/After Curtain Peel Stage */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          role="slider"
          tabIndex={0}
          aria-label="Drag to peel back the clean energy facade and reveal the industrial fossil supply chain underneath"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={revealedRealityPct}
          aria-valuetext={`${revealedRealityPct} percent industrial reality revealed`}
          className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[580px] w-full overflow-hidden rounded-2xl border border-[#CED9D2] bg-[#151918] select-none touch-none cursor-ew-resize focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B7A58]"
        >
          {/* Base Layer: Industrial Reality Underneath */}
          <SafeImage
            src={IMAGE_PATHS.heroDirty}
            alt="Terraced open-pit mine with diesel haul trucks and coal-fired metallurgical smelter smokestacks"
            fallbackTitle="Industrial Extraction & Smelting Reality"
            fallbackTone="industrial"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Top Layer: Clean Energy Brochure Clipped by Curtain Position */}
          <div
            className="absolute inset-0 h-full w-full will-change-[clip-path]"
            style={{ clipPath: `inset(0 ${100 - curtainPos}% 0 0)` }}
          >
            <SafeImage
              src={IMAGE_PATHS.heroClean}
              alt="Sunlit green hillside with gleaming white wind turbines, solar panels, and an electric car"
              fallbackTitle="Clean Energy Brochure Facade"
              fallbackTone="clean"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Interactive Context Callout Pins that morph dynamically as the curtain passes over them! */}
          {STAGE_MARKERS.map((marker) => {
            const isRevealed = marker.x >= curtainPos;
            return (
              <div
                key={marker.id}
                style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                className="pointer-events-none absolute hidden sm:block -translate-x-1/2 -translate-y-1/2 transition-transform duration-200"
              >
                <div
                  className={`max-w-[220px] rounded-lg px-3 py-2 text-left shadow-md backdrop-blur-md transition-colors duration-200 ${
                    isRevealed
                      ? 'bg-[#151918]/88 text-white border border-[#D97706]/50'
                      : 'bg-white/90 text-[#111916] border border-[#0B7A58]/35'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                    {isRevealed ? (
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0B7A58]" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      {isRevealed ? marker.dirtyLabel : marker.cleanLabel}
                    </span>
                  </div>
                  <p
                    className={`mt-0.5 text-[11px] leading-snug ${
                      isRevealed ? 'text-[#D6DCD9]' : 'text-[#3E4C46]'
                    }`}
                  >
                    {isRevealed ? marker.dirtyDetail : marker.cleanDetail}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Measured Bottom Contrast Scrim & Explicit Dual-Side Labels */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-12 pb-4 sm:px-6 sm:pb-5">
            <div className="flex items-center gap-2 text-white">
              <Eye className="h-4 w-4 text-[#5EEAD4] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold tracking-tight">What the brochure sells</p>
                <p className="hidden sm:block text-[11px] text-white/75">Zero tailpipe · Silent operation</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-right text-white">
              <div>
                <p className="text-xs font-semibold tracking-tight">What builds & backs it</p>
                <p className="hidden sm:block text-[11px] text-white/75">Coal smelting · Diesel mining · Fossil baseload</p>
              </div>
              <Layers className="h-4 w-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
            </div>
          </div>

          {/* Vertical Curtain Divider Line & Tactile Grab Handle */}
          <div
            className="pointer-events-none absolute inset-y-0 w-[2px] bg-white shadow-[0_0_12px_rgba(0,0,0,0.55)]"
            style={{ left: `${curtainPos}%` }}
          >
            <div
              className={`absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#151918] text-white shadow-lg transition-transform duration-150 ${
                isDragging ? 'scale-110 bg-[#C2590A]' : ''
              }`}
            >
              <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Accessible Helper Caption below Stage */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#54645E]">
          <span>Drag handle left or right — or use arrow keys when focused — to peel back the green curtain.</span>
          <span className="font-mono tabular-nums">
            Brochure {curtainPos}% / Industrial Reality {revealedRealityPct}%
          </span>
        </div>

        {/* Full-Width 4-Column Key Fact Strip below the Hero */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-[#D8E2DC] border-y border-[#D8E2DC] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="py-6 sm:px-5 lg:first:pl-0 lg:last:pr-0">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-[#111916]">
                  {metric.value}
                </span>
                <span className="text-xs font-medium text-[#C2590A]">{metric.unit}</span>
              </div>
              <p className="mt-2 font-display text-base font-semibold text-[#111916]">
                {metric.label}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475650]">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
