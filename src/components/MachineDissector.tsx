import { useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Info, Layers, Receipt } from 'lucide-react';
import { CLEAN_MACHINES, type CleanMachine } from '../data/energyData';
import { SafeImage } from './SafeImage';

export function MachineDissector() {
  const [selectedMachineId, setSelectedMachineId] = useState<CleanMachine['id']>('solar');
  const [activeHotspotIndex, setActiveHotspotIndex] = useState<number>(0);
  const [xrayDepth, setXrayDepth] = useState<number>(80);

  const machine = CLEAN_MACHINES.find((m) => m.id === selectedMachineId) ?? CLEAN_MACHINES[0];
  const safeHotspotIndex = Math.min(activeHotspotIndex, machine.hotspots.length - 1);
  const activeHotspot = machine.hotspots[safeHotspotIndex];

  const handleSelectMachine = (id: CleanMachine['id']) => {
    setSelectedMachineId(id);
    setActiveHotspotIndex(0);
  };

  const handlePrevHotspot = () => {
    setActiveHotspotIndex((prev) => (prev === 0 ? machine.hotspots.length - 1 : prev - 1));
  };

  const handleNextHotspot = () => {
    setActiveHotspotIndex((prev) => (prev + 1) % machine.hotspots.length);
  };

  // Compositor-only image filter driven by X-Ray Depth slider
  const grayscaleAmt = Math.round((xrayDepth / 100) * 45);
  const contrastAmt = 100 + Math.round((xrayDepth / 100) * 18);

  return (
    <section id="dissector" className="bg-[#151918] py-20 text-[#F2F5F3] sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between pb-10 border-b border-[#2A322F]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#A7B4AE]">
              02. Supply Chain Dissector <span aria-hidden="true" className="mx-1.5">·</span> Before the First Clean Watt
            </p>
            <h2
              className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#F2F5F3] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Inspect the dirty receipt inside every clean machine.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#A7B4AE]">
              Select a green technology below and click any numbered marker on the photograph to trace the coal, crude oil, natural gas, and diesel spent building it.
            </p>
          </div>

          {/* Machine Selector Tabs (Interactive Functional Buttons) */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#1F2523] p-1 border border-[#2A322F] self-start lg:self-end"
            role="tablist"
            aria-label="Choose a clean energy technology to inspect"
          >
            {CLEAN_MACHINES.map((item) => {
              const isSelected = item.id === machine.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectMachine(item.id)}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] ${
                    isSelected
                      ? 'bg-[#F2F5F3] text-[#111916]'
                      : 'text-[#A7B4AE] hover:text-[#F2F5F3]'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Brochure vs Reality Banner Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 border-b border-[#2A322F] pb-8">
          <div>
            <p className="text-xs font-medium text-[#5EEAD4]">The Brochure Promise</p>
            <p className="mt-1 font-display text-lg font-medium text-[#F2F5F3]">
              “{machine.brochureClaim}”
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">The Supply-Chain Reality</p>
            <p className="mt-1 font-display text-lg font-semibold text-[#F2F5F3]">
              {machine.realityHeadline}
            </p>
          </div>
        </div>

        {/* Two-Zone Sandbox: Interactive Visual Stage (7 cols) + Itemized Dirty Receipt (5 cols) */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left Zone: Interactive Photo with Hotspots & X-Ray Exposure Slider */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#D6DCD9]">
                <Layers className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                <label htmlFor="xray-depth-slider">
                  X-Ray Exposure: <span className="font-mono tabular-nums text-white">{xrayDepth}%</span>
                </label>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-56">
                <span className="text-[11px] text-[#8E9B95] whitespace-nowrap">Surface</span>
                <input
                  id="xray-depth-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={xrayDepth}
                  onChange={(e) => setXrayDepth(Number(e.target.value))}
                  className="curtain-slider curtain-slider-dark w-full"
                />
                <span className="text-[11px] text-[#F59E0B] whitespace-nowrap">Supply Chain</span>
              </div>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#2E3734] bg-[#0E1110]">
              <div
                className="h-full w-full transition-[filter] duration-150"
                style={{ filter: `grayscale(${grayscaleAmt}%) contrast(${contrastAmt}%)` }}
              >
                <SafeImage
                  src={machine.image}
                  alt={machine.imageAlt}
                  fallbackTitle={`${machine.name} Industrial Supply Chain`}
                  fallbackTone="industrial"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Subtle X-Ray grid scanlines scaled by X-Ray Depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                style={{
                  opacity: (xrayDepth / 100) * 0.25,
                  backgroundImage:
                    'linear-gradient(to right, rgba(245,158,11,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.22) 1px, transparent 1px)',
                  backgroundSize: '44px 44px',
                }}
              />

              {/* Interactive Numbered Hotspots */}
              {machine.hotspots.map((spot, idx) => {
                const isActive = idx === safeHotspotIndex;
                const isVisible = xrayDepth >= 10 || isActive;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspotIndex(idx)}
                    style={{
                      left: `${spot.x}%`,
                      top: `${spot.y}%`,
                      opacity: isVisible ? 1 : 0.35,
                    }}
                    aria-label={`Inspect item ${spot.number}: ${spot.label}`}
                    aria-pressed={isActive}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full font-mono text-sm font-semibold tabular-nums transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isActive
                        ? 'scale-115 bg-[#D97706] text-[#111916] ring-4 ring-[#D97706]/40 shadow-lg z-20'
                        : 'bg-[#151918]/90 text-white border border-white/60 hover:scale-105 hover:bg-[#D97706] hover:text-[#111916] z-10'
                    }`}
                  >
                    {spot.number}
                  </button>
                );
              })}

              {/* Bottom Caption Scrim on Image */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pt-10 pb-3.5 text-xs text-white">
                <span className="font-medium truncate pr-4">
                  Selected #{activeHotspot.number}: {activeHotspot.label}
                </span>
                <span className="font-mono tabular-nums text-[#FCD34D] shrink-0">
                  {activeHotspot.carbonDebtKg.toLocaleString()} kg CO2e
                </span>
              </div>
            </div>

            {/* Active Hotspot Detail Readout + Step Controls */}
            <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-[#2A322F] bg-[#1C211F] p-5 flex-1">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-lg font-semibold text-white">
                    {activeHotspot.number}. {activeHotspot.label}
                  </p>
                  <span className="font-mono text-xs tabular-nums text-[#F59E0B]">
                    {activeHotspot.quantity}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A7B4AE]">
                  Unclean input: <span className="text-[#F2F5F3] font-medium">{activeHotspot.uncleanSource}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  Material: <span className="text-[#F2F5F3]">{activeHotspot.material}</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#D6DCD9]">
                  {activeHotspot.explanation}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#2A322F] pt-3.5">
                <span className="font-mono text-xs tabular-nums text-[#8E9B95]">
                  Component {safeHotspotIndex + 1} of {machine.hotspots.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevHotspot}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#323C38] px-3 py-1.5 text-xs font-medium text-[#E4E9E6] whitespace-nowrap shrink-0 hover:bg-[#252C29] cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={handleNextHotspot}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5F3] px-3 py-1.5 text-xs font-semibold text-[#111916] whitespace-nowrap shrink-0 hover:bg-white cursor-pointer"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Zone: The Itemized "Hidden Fossil Receipt" */}
          <div className="lg:col-span-5 flex flex-col rounded-xl border border-[#2A322F] bg-[#1C211F] p-6">
            <div className="flex items-start justify-between gap-4 border-b border-dashed border-[#38433F] pb-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#F59E0B]">
                  <Receipt className="h-4 w-4" aria-hidden="true" />
                  <span>Upfront Fossil Receipt</span>
                </div>
                <h3 className="mt-1.5 font-display text-xl font-bold text-white">
                  {machine.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#A7B4AE]">{machine.unitEvaluated}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#8E9B95]">Upfront Debt</p>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#F59E0B]">
                  {machine.totalUpfrontCo2Kg.toLocaleString()}
                </p>
                <p className="font-mono text-[11px] text-[#A7B4AE]">kg CO2e</p>
              </div>
            </div>

            {/* Interactive Itemized Line Items */}
            <div className="divide-y divide-[#2A322F] py-2 flex-1">
              {machine.hotspots.map((spot, idx) => {
                const isActive = idx === safeHotspotIndex;
                const pctOfTotal = Math.round((spot.carbonDebtKg / machine.totalUpfrontCo2Kg) * 100);
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspotIndex(idx)}
                    className={`w-full py-3.5 px-2.5 text-left transition-colors duration-150 rounded-lg cursor-pointer ${
                      isActive ? 'bg-[#262E2B]' : 'hover:bg-[#222926]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-semibold text-white">
                        {spot.number}. {spot.label}
                      </span>
                      <span className="font-mono text-sm font-medium tabular-nums text-[#FCD34D] shrink-0">
                        {spot.carbonDebtKg.toLocaleString()} kg
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#A7B4AE]">
                      <span className="truncate">{spot.uncleanSource}</span>
                      <span className="font-mono tabular-nums shrink-0">{pctOfTotal}%</span>
                    </div>
                    {/* Subtle horizontal share bar */}
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#111514]">
                      <div
                        className="h-full rounded-full transition-transform duration-200 origin-left"
                        style={{
                          transform: `scaleX(${pctOfTotal / 100})`,
                          backgroundColor: isActive ? '#F59E0B' : '#64746E',
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Receipt Totals & Honest Nuance */}
            <div className="mt-4 border-t border-dashed border-[#38433F] pt-5 space-y-3">
              <div className="flex items-start justify-between gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-[#A7B4AE]">
                  <Flame className="h-3.5 w-3.5 text-[#F59E0B] shrink-0" aria-hidden="true" />
                  Primary fossil link
                </span>
                <span className="text-right font-medium text-white">{machine.fossilShareBuild}</span>
              </div>

              <div className="flex items-start justify-between gap-4 text-xs">
                <span className="text-[#A7B4AE]">Carbon payback time</span>
                <span className="text-right font-mono tabular-nums text-[#5EEAD4]">
                  {machine.paybackPeriod}
                </span>
              </div>

              <div className="pt-3 border-t border-[#2A322F]">
                <div className="flex items-start gap-2 text-xs leading-relaxed text-[#B6C2BC]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5EEAD4]" aria-hidden="true" />
                  <p>
                    <strong className="font-semibold text-white">Full picture: </strong>
                    {machine.honestContext}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
