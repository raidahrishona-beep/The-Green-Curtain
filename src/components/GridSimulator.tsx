import { useEffect, useMemo, useState } from 'react';
import {
  BatteryCharging,
  CheckCircle2,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Wind,
  Zap,
} from 'lucide-react';
import { WEATHER_SCENARIOS, type WeatherScenarioId } from '../data/energyData';

interface HourlySimulationPoint {
  hour: number;
  demand: number;
  solar: number;
  wind: number;
  batteryDischarge: number;
  batteryCharge: number;
  batterySoc: number;
  fossilBackup: number;
  cleanServed: number;
  cleanPct: number;
  co2Intensity: number; // g CO2 / kWh
}

function formatHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  return `${String(normalized).padStart(2, '0')}:00`;
}

export function GridSimulator() {
  const [scenarioId, setScenarioId] = useState<WeatherScenarioId>('calm_evening');
  const [currentHour, setCurrentHour] = useState<number>(20);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [solarCapacity, setSolarCapacity] = useState<number>(36); // GW
  const [windCapacity, setWindCapacity] = useState<number>(22); // GW
  const [batteryCapacity, setBatteryCapacity] = useState<number>(24); // GWh
  const [evSurge, setEvSurge] = useState<number>(12); // GW evening peak

  const scenario =
    WEATHER_SCENARIOS.find((s) => s.id === scenarioId) ?? WEATHER_SCENARIOS[0];

  // Auto-advance 24-hour clock when Play is active
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentHour((prev) => (prev + 1) % 24);
    }, 850);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Simulate realistic 24-hour dispatch with battery storage & fossil peaker fill-in
  const hourlyData = useMemo<HourlySimulationPoint[]>(() => {
    const points: HourlySimulationPoint[] = [];
    // Start day with 45% battery state of charge
    let batterySoc = batteryCapacity * 0.45;
    const maxBatteryRate = Math.max(4, batteryCapacity * 0.35);

    for (let h = 0; h < 24; h++) {
      // Base city demand curve (peaks morning 8-10 and evening 17-22)
      const baseDemand =
        26 +
        6 * Math.sin(((h - 6) / 24) * Math.PI * 2) +
        11 * Math.exp(-Math.pow((h - 19.5) / 3.2, 2)) +
        4 * Math.exp(-Math.pow((h - 9) / 2.2, 2));

      // Evening EV charging curve peaks around 18:00 - 22:00
      const evDemand =
        evSurge *
        (0.15 +
          0.85 * Math.exp(-Math.pow((h - 20) / 2.6, 2)) +
          0.2 * Math.exp(-Math.pow((h - 8) / 2.0, 2)));

      const demand = Math.max(18, baseDemand * scenario.demandMultiplier + evDemand);

      // Solar bell curve strictly between 6:00 and 19:00
      const solarCurve =
        h >= 6 && h <= 19 ? Math.sin(((h - 6) / 13) * Math.PI) : 0;
      const solar = solarCapacity * Math.pow(solarCurve, 1.35) * scenario.solarMultiplier;

      // Wind curve slightly stronger overnight & late afternoon
      const windWave =
        scenario.windBase +
        (1 - scenario.windBase) *
          (0.45 + 0.35 * Math.cos(((h - 2) / 24) * Math.PI * 2));
      const wind = windCapacity * Math.max(0.06, Math.min(0.95, windWave * scenario.windMultiplier));

      const rawRenewable = solar + wind;
      let batteryCharge = 0;
      let batteryDischarge = 0;
      let fossilBackup = 0;

      if (rawRenewable >= demand) {
        const surplus = rawRenewable - demand;
        const room = Math.max(0, batteryCapacity - batterySoc);
        batteryCharge = Math.min(surplus, room, maxBatteryRate);
        batterySoc += batteryCharge * 0.9; // 90% round-trip efficiency
      } else {
        const deficit = demand - rawRenewable;
        batteryDischarge = Math.min(deficit, batterySoc, maxBatteryRate);
        batterySoc -= batteryDischarge;
        fossilBackup = Math.max(0, deficit - batteryDischarge);
      }

      const cleanServed = Math.min(demand, rawRenewable + batteryDischarge);
      const cleanPct = Math.round((cleanServed / demand) * 100);
      // Carbon intensity estimate: Renewables ~30 g/kWh lifecycle, Gas/Coal peakers ~560 g/kWh
      const co2Intensity = Math.round(
        (cleanServed * 32 + fossilBackup * 580) / Math.max(1, demand)
      );

      points.push({
        hour: h,
        demand: Number(demand.toFixed(1)),
        solar: Number(solar.toFixed(1)),
        wind: Number(wind.toFixed(1)),
        batteryDischarge: Number(batteryDischarge.toFixed(1)),
        batteryCharge: Number(batteryCharge.toFixed(1)),
        batterySoc: Number(batterySoc.toFixed(1)),
        fossilBackup: Number(fossilBackup.toFixed(1)),
        cleanServed: Number(cleanServed.toFixed(1)),
        cleanPct,
        co2Intensity,
      });
    }

    return points;
  }, [scenario, solarCapacity, windCapacity, batteryCapacity, evSurge]);

  const activePoint = hourlyData[currentHour];

  const dailySummary = useMemo(() => {
    const totalDemand = hourlyData.reduce((acc, p) => acc + p.demand, 0);
    const totalFossil = hourlyData.reduce((acc, p) => acc + p.fossilBackup, 0);
    const peakFossil = Math.max(...hourlyData.map((p) => p.fossilBackup));
    const cleanShare = Math.round(((totalDemand - totalFossil) / Math.max(1, totalDemand)) * 100);
    return {
      totalDemand: Math.round(totalDemand),
      totalFossil: Math.round(totalFossil),
      peakFossil: peakFossil.toFixed(1),
      cleanShare,
    };
  }, [hourlyData]);

  const handleReset = () => {
    setIsPlaying(false);
    setScenarioId('calm_evening');
    setCurrentHour(20);
    setSolarCapacity(36);
    setWindCapacity(22);
    setBatteryCapacity(24);
    setEvSurge(12);
  };

  // Determine explicit state label (never hue-only!)
  const gridStatus =
    activePoint.fossilBackup <= 0.2
      ? {
          label: '100% Renewable Right Now',
          tone: 'clean' as const,
          note: `At ${formatHour(currentHour)}, wind, sun, and stored battery power cover the full ${activePoint.demand} GW load—no fossil peaker required this hour.`,
        }
      : activePoint.fossilBackup / activePoint.demand < 0.35
      ? {
          label: `Fossil Peakers Active (+${activePoint.fossilBackup} GW)`,
          tone: 'mixed' as const,
          note: `At ${formatHour(currentHour)}, renewables cover ${activePoint.cleanPct}% of demand. Fast-ramping natural gas turbines fill the remaining ${activePoint.fossilBackup} GW gap.`,
        }
      : {
          label: `Heavy Fossil Reliance (+${activePoint.fossilBackup} GW)`,
          tone: 'fossil' as const,
          note:
            activePoint.solar === 0
              ? `At ${formatHour(currentHour)}, solar output is 0.0 GW and batteries are depleted. Gas and coal plants are supplying ${100 - activePoint.cleanPct}% of the electricity flowing into homes and EV chargers.`
              : `At ${formatHour(currentHour)}, ${scenario.label.toLowerCase()} conditions suppress renewables while demand hits ${activePoint.demand} GW—forcing fossil plants to carry ${100 - activePoint.cleanPct}% of the city.`,
        };

  // SVG Chart Geometry (24-Hour Supply vs Demand)
  const chartWidth = 640;
  const chartHeight = 200;
  const padL = 42;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const plotW = chartWidth - padL - padR;
  const plotH = chartHeight - padT - padB;
  const maxGW = Math.max(70, ...hourlyData.map((p) => Math.max(p.demand, p.solar + p.wind + p.batteryDischarge) * 1.1));

  const xForHour = (h: number) => padL + (h / 23) * plotW;
  const yForGW = (gw: number) => padT + plotH - (gw / maxGW) * plotH;

  const cleanAreaPath = useMemo(() => {
    const topPoints = hourlyData.map((p) => `${xForHour(p.hour)},${yForGW(p.cleanServed)}`).join(' L ');
    return `M ${xForHour(0)},${yForGW(0)} L ${topPoints} L ${xForHour(23)},${yForGW(0)} Z`;
  }, [hourlyData, maxGW]);

  const fossilAreaPath = useMemo(() => {
    const demandPoints = hourlyData.map((p) => `${xForHour(p.hour)},${yForGW(p.demand)}`).join(' L ');
    const cleanReversed = [...hourlyData]
      .reverse()
      .map((p) => `${xForHour(p.hour)},${yForGW(p.cleanServed)}`)
      .join(' L ');
    return `M ${demandPoints} L ${cleanReversed} Z`;
  }, [hourlyData, maxGW]);

  const demandLinePath = useMemo(() => {
    return (
      'M ' +
      hourlyData.map((p) => `${xForHour(p.hour)},${yForGW(p.demand)}`).join(' L ')
    );
  }, [hourlyData, maxGW]);

  const batteryPct =
    batteryCapacity > 0 ? Math.round((activePoint.batterySoc / batteryCapacity) * 100) : 0;

  return (
    <section id="simulator" className="bg-[#F7FAF8] py-20 sm:py-24 border-b border-[#D8E2DC]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between pb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#475650]">
              03. Interactive Grid Lab <span aria-hidden="true" className="mx-1.5">·</span> Intermittency & Peaker Plants
            </p>
            <h2
              className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#111916] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Try keeping a city lit for 24 hours without fossil backup.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#3E4C46]">
              Electricity must match demand every single second. Scrub through the day or press Play to watch what happens behind your wall outlet when the sun sets and everyone plugs in their EV.
            </p>
          </div>

          {/* 24-Hour Daily Tally Inline Summary (Zero-pill clean metrics) */}
          <div className="flex flex-wrap items-center gap-6 border-t border-[#D8E2DC] pt-4 lg:border-t-0 lg:pt-0">
            <div>
              <p className="text-xs text-[#54645E]">24h Clean Share</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#0B7A58]">
                {dailySummary.cleanShare}%
              </p>
            </div>
            <div className="h-8 w-[1px] bg-[#D8E2DC]" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#54645E]">24h Fossil Backup</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#C2590A]">
                {dailySummary.totalFossil} <span className="text-xs font-normal">GWh</span>
              </p>
            </div>
            <div className="h-8 w-[1px] bg-[#D8E2DC]" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#54645E]">Peak Fossil Surge</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#111916]">
                {dailySummary.peakFossil} <span className="text-xs font-normal">GW</span>
              </p>
            </div>
          </div>
        </div>

        {/* Two-Zone Educational Simulation Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Zone (7 cols): Live Grid Flow Schematic + Synchronized 24h Chart */}
          <div className="lg:col-span-7 space-y-6">
            {/* Live Grid Schematic Card (Single elevation) */}
            <div className="rounded-2xl border border-[#D8E2DC] bg-white p-5 sm:p-6">
              {/* Explicit Dual-Coded Status Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6EEE9]">
                <div className="flex items-center gap-2.5">
                  {gridStatus.tone === 'clean' ? (
                    <CheckCircle2 className="h-5 w-5 text-[#0B7A58] shrink-0" aria-hidden="true" />
                  ) : (
                    <Flame className="h-5 w-5 text-[#C2590A] shrink-0" aria-hidden="true" />
                  )}
                  <span
                    className={`font-display text-base font-bold ${
                      gridStatus.tone === 'clean' ? 'text-[#0B7A58]' : 'text-[#C2590A]'
                    }`}
                  >
                    {gridStatus.label}
                  </span>
                </div>

                <div className="flex items-center gap-4 font-mono text-xs tabular-nums text-[#3E4C46]">
                  <span>Clock: <strong className="text-[#111916]">{formatHour(currentHour)}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Grid CO2: <strong className="text-[#111916]">{activePoint.co2Intensity} g/kWh</strong></span>
                </div>
              </div>

              {/* Animated SVG Power Flow Schematic */}
              <div className="mt-4 overflow-hidden rounded-xl bg-[#F4F8F5] border border-[#E4ECE7] p-3 sm:p-4">
                <svg
                  viewBox="0 0 640 260"
                  className="w-full h-auto block"
                  role="img"
                  aria-label={`Live grid flow at ${formatHour(currentHour)}: Solar ${activePoint.solar} GW, Wind ${activePoint.wind} GW, Battery ${activePoint.batteryDischarge} GW, Fossil backup ${activePoint.fossilBackup} GW supplying ${activePoint.demand} GW demand`}
                >
                  {/* Connection Paths from Sources to Central Bus (x=370, y=130) */}
                  {/* 1. Solar Path */}
                  <path
                    d="M 185 38 C 275 38, 285 110, 355 122"
                    fill="none"
                    stroke="#D8E2DC"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  {activePoint.solar > 0.2 && (
                    <path
                      d="M 185 38 C 275 38, 285 110, 355 122"
                      fill="none"
                      stroke="#0B7A58"
                      strokeWidth="4"
                      strokeDasharray="10 8"
                      strokeLinecap="round"
                      className={activePoint.solar > 15 ? 'animate-flow-fast' : 'animate-flow-medium'}
                    />
                  )}

                  {/* 2. Wind Path */}
                  <path
                    d="M 185 98 C 265 98, 285 124, 355 128"
                    fill="none"
                    stroke="#D8E2DC"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  {activePoint.wind > 0.2 && (
                    <path
                      d="M 185 98 C 265 98, 285 124, 355 128"
                      fill="none"
                      stroke="#0284C7"
                      strokeWidth="4"
                      strokeDasharray="10 8"
                      strokeLinecap="round"
                      className={activePoint.wind > 12 ? 'animate-flow-fast' : 'animate-flow-slow'}
                    />
                  )}

                  {/* 3. Battery Path */}
                  <path
                    d="M 185 158 C 265 158, 285 136, 355 134"
                    fill="none"
                    stroke="#D8E2DC"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  {activePoint.batteryDischarge > 0.2 && (
                    <path
                      d="M 185 158 C 265 158, 285 136, 355 134"
                      fill="none"
                      stroke="#0D9488"
                      strokeWidth="4"
                      strokeDasharray="10 8"
                      strokeLinecap="round"
                      className="animate-flow-medium"
                    />
                  )}

                  {/* 4. Hidden Fossil Peaker Path */}
                  <path
                    d="M 185 220 C 275 220, 285 150, 355 140"
                    fill="none"
                    stroke={activePoint.fossilBackup > 0.2 ? '#FDE68A' : '#E2E8E4'}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  {activePoint.fossilBackup > 0.2 && (
                    <path
                      d="M 185 220 C 275 220, 285 150, 355 140"
                      fill="none"
                      stroke="#C2590A"
                      strokeWidth="5"
                      strokeDasharray="10 8"
                      strokeLinecap="round"
                      className={activePoint.fossilBackup > 12 ? 'animate-flow-fast' : 'animate-flow-medium'}
                    />
                  )}

                  {/* Main Trunk from Bus to City & EV Chargers */}
                  <path
                    d="M 415 130 L 478 130"
                    fill="none"
                    stroke="#D8E2DC"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 415 130 L 478 130"
                    fill="none"
                    stroke={activePoint.fossilBackup > 0.2 ? '#C2590A' : '#0B7A58'}
                    strokeWidth="6"
                    strokeDasharray="12 8"
                    strokeLinecap="round"
                    className="animate-flow-fast"
                  />

                  {/* Source Node 1: Solar */}
                  <g transform="translate(14, 14)">
                    <rect
                      width="172"
                      height="48"
                      rx="10"
                      fill="#FFFFFF"
                      stroke={activePoint.solar > 0.2 ? '#0B7A58' : '#D8E2DC'}
                      strokeWidth="1.5"
                    />
                    <text x="14" y="21" fontSize="11" fontWeight="600" fill="#475650">
                      SOLAR ARRAYS
                    </text>
                    <text x="14" y="38" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill={activePoint.solar > 0.2 ? '#0B7A58' : '#8E9B95'}>
                      {activePoint.solar.toFixed(1)} GW
                    </text>
                    <text x="158" y="36" textAnchor="end" fontSize="10" fill="#64746E">
                      {activePoint.solar === 0 ? 'Dark' : 'Active'}
                    </text>
                  </g>

                  {/* Source Node 2: Wind */}
                  <g transform="translate(14, 74)">
                    <rect
                      width="172"
                      height="48"
                      rx="10"
                      fill="#FFFFFF"
                      stroke={activePoint.wind > 0.2 ? '#0284C7' : '#D8E2DC'}
                      strokeWidth="1.5"
                    />
                    <text x="14" y="21" fontSize="11" fontWeight="600" fill="#475650">
                      WIND TURBINES
                    </text>
                    <text x="14" y="38" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#0284C7">
                      {activePoint.wind.toFixed(1)} GW
                    </text>
                    <text x="158" y="36" textAnchor="end" fontSize="10" fill="#64746E">
                      {Math.round((activePoint.wind / Math.max(1, windCapacity)) * 100)}% cap
                    </text>
                  </g>

                  {/* Source Node 3: Grid Battery */}
                  <g transform="translate(14, 134)">
                    <rect
                      width="172"
                      height="48"
                      rx="10"
                      fill="#FFFFFF"
                      stroke={activePoint.batteryDischarge > 0.2 ? '#0D9488' : '#D8E2DC'}
                      strokeWidth="1.5"
                    />
                    <text x="14" y="21" fontSize="11" fontWeight="600" fill="#475650">
                      GRID BATTERY ({batteryPct}%)
                    </text>
                    <text x="14" y="38" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#0D9488">
                      {activePoint.batteryDischarge > 0
                        ? `-${activePoint.batteryDischarge.toFixed(1)} GW`
                        : activePoint.batteryCharge > 0
                        ? `+${activePoint.batteryCharge.toFixed(1)} GW`
                        : '0.0 GW'}
                    </text>
                    <text x="158" y="36" textAnchor="end" fontSize="10" fill="#64746E">
                      {activePoint.batterySoc === 0
                        ? 'Empty'
                        : activePoint.batteryCharge > 0
                        ? 'Charging'
                        : 'Ready'}
                    </text>
                  </g>

                  {/* Source Node 4: Hidden Fossil Peakers */}
                  <g transform="translate(14, 194)">
                    <rect
                      width="172"
                      height="52"
                      rx="10"
                      fill={activePoint.fossilBackup > 0.2 ? '#1D2220' : '#FFFFFF'}
                      stroke={activePoint.fossilBackup > 0.2 ? '#C2590A' : '#D8E2DC'}
                      strokeWidth={activePoint.fossilBackup > 0.2 ? '2' : '1.5'}
                    />
                    <text
                      x="14"
                      y="21"
                      fontSize="11"
                      fontWeight="700"
                      fill={activePoint.fossilBackup > 0.2 ? '#FCD34D' : '#475650'}
                    >
                      GAS & COAL BACKUP
                    </text>
                    <text
                      x="14"
                      y="40"
                      fontSize="15"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                      fill={activePoint.fossilBackup > 0.2 ? '#FFFFFF' : '#8E9B95'}
                    >
                      {activePoint.fossilBackup.toFixed(1)} GW
                    </text>
                    <text
                      x="158"
                      y="38"
                      textAnchor="end"
                      fontSize="10"
                      fontWeight="600"
                      fill={activePoint.fossilBackup > 0.2 ? '#F59E0B' : '#64746E'}
                    >
                      {activePoint.fossilBackup > 0.2 ? 'FIRING' : 'Standby'}
                    </text>
                  </g>

                  {/* Central Mixing Bus */}
                  <g transform="translate(352, 96)">
                    <rect
                      width="66"
                      height="68"
                      rx="12"
                      fill="#151918"
                    />
                    <text x="33" y="29" textAnchor="middle" fontSize="10" fontWeight="600" fill="#A7B4AE">
                      GRID
                    </text>
                    <text
                      x="33"
                      y="48"
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                      fill={activePoint.cleanPct >= 95 ? '#5EEAD4' : '#F59E0B'}
                    >
                      {activePoint.cleanPct}%
                    </text>
                    <text x="33" y="60" textAnchor="middle" fontSize="9" fill="#8E9B95">
                      clean
                    </text>
                  </g>

                  {/* Destination Node: City & EV Chargers */}
                  <g transform="translate(476, 78)">
                    <rect
                      width="150"
                      height="104"
                      rx="12"
                      fill="#FFFFFF"
                      stroke="#151918"
                      strokeWidth="1.5"
                    />
                    <text x="14" y="24" fontSize="11" fontWeight="700" fill="#111916">
                      CITY & EV GRID
                    </text>
                    <text
                      x="14"
                      y="50"
                      fontSize="20"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#111916"
                    >
                      {activePoint.demand.toFixed(1)} GW
                    </text>
                    <text x="14" y="69" fontSize="10.5" fill="#475650">
                      Current wall power:
                    </text>
                    <text
                      x="14"
                      y="87"
                      fontSize="11"
                      fontWeight="700"
                      fill={activePoint.fossilBackup > 0.2 ? '#C2590A' : '#0B7A58'}
                    >
                      {activePoint.fossilBackup > 0.2
                        ? `${100 - activePoint.cleanPct}% fossil electrons`
                        : '100% clean electrons'}
                    </text>
                  </g>
                </svg>
              </div>

              {/* Reality Check Dynamic Callout */}
              <div className="mt-4 rounded-xl bg-[#F4F8F5] px-4 py-3.5 text-sm leading-relaxed text-[#25332E]">
                <strong className="font-semibold text-[#111916]">What is happening: </strong>
                {gridStatus.note}
              </div>
            </div>

            {/* Synchronized 24-Hour Supply vs Demand Curve Chart */}
            <div className="rounded-2xl border border-[#D8E2DC] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <div>
                  <h3 className="font-display text-base font-bold text-[#111916]">
                    24-Hour Supply vs. Demand Curve
                  </h3>
                  <p className="text-xs text-[#54645E]">
                    Click any hour on the graph to inspect the fossil gap.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-[#475650]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#0B7A58]/75" aria-hidden="true" />
                    Clean + Battery
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#C2590A]/80" aria-hidden="true" />
                    Fossil Backup
                  </span>
                </div>
              </div>

              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-auto block cursor-pointer select-none"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const relX = ((e.clientX - rect.left) / rect.width) * chartWidth;
                  const hour = Math.round(((relX - padL) / plotW) * 23);
                  setCurrentHour(Math.max(0, Math.min(23, hour)));
                }}
                role="img"
                aria-label="24-hour stacked area chart comparing renewable power against fossil fuel backup"
              >
                {/* Horizontal grid lines */}
                {[0, 0.5, 1].map((fraction) => {
                  const val = Math.round(maxGW * fraction);
                  const y = yForGW(val);
                  return (
                    <g key={fraction}>
                      <line
                        x1={padL}
                        x2={chartWidth - padR}
                        y1={y}
                        y2={y}
                        stroke="#E6EEE9"
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                        fill="#64746E"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Fossil Backup Area */}
                <path d={fossilAreaPath} fill="#C2590A" fillOpacity="0.28" />
                {/* Clean Energy Served Area */}
                <path d={cleanAreaPath} fill="#0B7A58" fillOpacity="0.25" />

                {/* Total Demand Line */}
                <path
                  d={demandLinePath}
                  fill="none"
                  stroke="#111916"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />

                {/* Active Hour Vertical Cursor */}
                <line
                  x1={xForHour(currentHour)}
                  x2={xForHour(currentHour)}
                  y1={padT}
                  y2={padT + plotH}
                  stroke="#111916"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <circle
                  cx={xForHour(currentHour)}
                  cy={yForGW(activePoint.demand)}
                  r="5"
                  fill={activePoint.fossilBackup > 0.2 ? '#C2590A' : '#0B7A58'}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />

                {/* X-axis Hour Labels */}
                {[0, 4, 8, 12, 16, 20, 23].map((h) => (
                  <text
                    key={h}
                    x={xForHour(h)}
                    y={chartHeight - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#54645E"
                  >
                    {formatHour(h)}
                  </text>
                ))}
              </svg>
            </div>
          </div>

          {/* Right Zone (5 cols): Operator Control Deck */}
          <div className="lg:col-span-5 rounded-2xl border border-[#D8E2DC] bg-white p-6 space-y-6">
            {/* Playback & Time Scrubber */}
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-base font-bold text-[#111916]">
                  Simulation Controls
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#111916] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#232F2B] cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        Play Day
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E2DC] px-3 py-2 text-xs font-medium text-[#3E4C46] whitespace-nowrap shrink-0 hover:bg-[#EEF3F0] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="sim-hour-slider" className="text-[#3E4C46]">
                    Time of Day
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#111916]">
                    {formatHour(currentHour)}
                  </span>
                </div>
                <input
                  id="sim-hour-slider"
                  type="range"
                  min={0}
                  max={23}
                  value={currentHour}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setCurrentHour(Number(e.target.value));
                  }}
                  className="curtain-slider mt-2 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-[#64746E]">
                  <span>00:00</span>
                  <span>06:00</span>
                  <span>12:00</span>
                  <span>18:00</span>
                  <span>23:00</span>
                </div>
              </div>
            </div>

            {/* Weather & Season Presets */}
            <div className="border-t border-[#E6EEE9] pt-5">
              <p className="text-xs font-semibold text-[#111916]">Weather Conditions</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {WEATHER_SCENARIOS.map((item) => {
                  const isActive = item.id === scenarioId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setScenarioId(item.id)}
                      className={`rounded-lg border px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap truncate transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'border-[#111916] bg-[#111916] text-white'
                          : 'border-[#D8E2DC] bg-[#F7FAF8] text-[#3E4C46] hover:border-[#9EB0A6] hover:text-[#111916]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#54645E]">{scenario.summary}</p>
            </div>

            {/* Labeled Infrastructure Sliders */}
            <div className="border-t border-[#E6EEE9] pt-5 space-y-4">
              <p className="text-xs font-semibold text-[#111916]">Grid Buildout Parameters</p>

              {/* Solar */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="solar-slider" className="inline-flex items-center gap-1.5 font-medium text-[#3E4C46]">
                    <Sun className="h-3.5 w-3.5 text-[#0B7A58]" aria-hidden="true" />
                    Solar Capacity
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-[#111916]">
                    {solarCapacity} GW
                  </span>
                </div>
                <input
                  id="solar-slider"
                  type="range"
                  min={5}
                  max={70}
                  value={solarCapacity}
                  onChange={(e) => setSolarCapacity(Number(e.target.value))}
                  className="curtain-slider mt-1.5 w-full"
                />
              </div>

              {/* Wind */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="wind-slider" className="inline-flex items-center gap-1.5 font-medium text-[#3E4C46]">
                    <Wind className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    Wind Capacity
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-[#111916]">
                    {windCapacity} GW
                  </span>
                </div>
                <input
                  id="wind-slider"
                  type="range"
                  min={5}
                  max={60}
                  value={windCapacity}
                  onChange={(e) => setWindCapacity(Number(e.target.value))}
                  className="curtain-slider mt-1.5 w-full"
                />
              </div>

              {/* Battery */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="battery-slider" className="inline-flex items-center gap-1.5 font-medium text-[#3E4C46]">
                    <BatteryCharging className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                    Grid Battery Storage
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-[#111916]">
                    {batteryCapacity} GWh
                  </span>
                </div>
                <input
                  id="battery-slider"
                  type="range"
                  min={0}
                  max={140}
                  step={4}
                  value={batteryCapacity}
                  onChange={(e) => setBatteryCapacity(Number(e.target.value))}
                  className="curtain-slider mt-1.5 w-full"
                />
              </div>

              {/* Evening EV Surge */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="ev-slider" className="inline-flex items-center gap-1.5 font-medium text-[#3E4C46]">
                    <Zap className="h-3.5 w-3.5 text-[#C2590A]" aria-hidden="true" />
                    Evening EV Charging Surge
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-[#111916]">
                    +{evSurge} GW
                  </span>
                </div>
                <input
                  id="ev-slider"
                  type="range"
                  min={0}
                  max={28}
                  value={evSurge}
                  onChange={(e) => setEvSurge(Number(e.target.value))}
                  className="curtain-slider mt-1.5 w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
