export const IMAGE_PATHS = {
  heroClean: '/src/assets/images/hero_clean_facade_1797303823138.jpg',
  heroDirty: '/src/assets/images/hero_industrial_reality_1797303824931.jpg',
  solar: '/src/assets/images/tech_solar_reality_1797303824595.jpg',
  wind: '/src/assets/images/tech_wind_reality_1797303826262.jpg',
  ev: '/src/assets/images/tech_ev_reality_1797303826603.jpg',
  hydrogen: '/src/assets/images/tech_hydrogen_reality_1797303826681.jpg',
} as const;

export interface HeroMetric {
  value: string;
  unit: string;
  label: string;
  detail: string;
}

export const HERO_METRICS: HeroMetric[] = [
  {
    value: '80%',
    unit: 'coal-fired smelting',
    label: 'Global Solar Polysilicon',
    detail: 'Purifying quartz into solar silicon requires 2,000 °C electric arc furnaces largely powered by coal grids.',
  },
  {
    value: '220',
    unit: 'tons of coking coal',
    label: 'Per 3 MW Wind Turbine',
    detail: 'Steel towers, reinforced concrete pads, and fiberglass epoxy blades demand heavy fossil feedstocks.',
  },
  {
    value: '500k',
    unit: 'lbs of earth moved',
    label: 'One 75 kWh EV Battery',
    detail: 'Extracting lithium, cobalt, nickel, and graphite relies on diesel excavators and chemical refineries.',
  },
  {
    value: '96%',
    unit: 'made from fossil gas',
    label: 'Global Hydrogen Supply',
    detail: 'Nearly all hydrogen sold today is stripped from natural gas or coal, releasing 9–12 kg of CO2 per kg.',
  },
];

export interface HotspotItem {
  id: string;
  number: number;
  label: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  uncleanSource: string;
  material: string;
  carbonDebtKg: number;
  quantity: string;
  explanation: string;
}

export interface CleanMachine {
  id: 'solar' | 'wind' | 'ev' | 'hydrogen';
  name: string;
  brochureClaim: string;
  realityHeadline: string;
  image: string;
  imageAlt: string;
  unitEvaluated: string;
  totalUpfrontCo2Kg: number;
  fossilShareBuild: string;
  paybackPeriod: string;
  honestContext: string;
  hotspots: HotspotItem[];
}

export const CLEAN_MACHINES: CleanMachine[] = [
  {
    id: 'solar',
    name: 'Solar Panel',
    brochureClaim: 'Pure sunlight turned directly into zero-emission power.',
    realityHeadline: 'Born in 2,000 °C coal-fired quartz furnaces.',
    image: IMAGE_PATHS.solar,
    imageAlt: 'Crystalline silicon solar panels in the foreground with coal power cooling towers in the distance',
    unitEvaluated: '1 Residential 10 kW Array (25 Panels)',
    totalUpfrontCo2Kg: 14800,
    fossilShareBuild: '78% coal & gas grid power during refining',
    paybackPeriod: '1.5 to 3.0 years of sunny operation',
    honestContext:
      'Over a 25-year lifespan, solar emits roughly 90% less CO2 per kWh than coal. The catch: manufacturing millions of new panels right now burns massive coal upfront.',
    hotspots: [
      {
        id: 'solar-silicon',
        number: 1,
        label: 'Polysilicon Wafers',
        x: 56,
        y: 66,
        uncleanSource: 'Coal-fired electricity & coal carbon',
        material: 'High-purity polysilicon (99.9999%)',
        carbonDebtKg: 8400,
        quantity: '42 kg refined silicon',
        explanation:
          'Quartz sand is chemically reduced with coal or wood charcoal in electric arc furnaces, then purified in energy-hungry factories heavily concentrated in coal-powered provinces.',
      },
      {
        id: 'solar-power',
        number: 2,
        label: 'Refinery Coal Grid',
        x: 34,
        y: 35,
        uncleanSource: 'Sub-bituminous thermal coal',
        material: 'Industrial process heat & electricity',
        carbonDebtKg: 3200,
        quantity: '11,500 kWh smelting energy',
        explanation:
          'Ingot growing and wafer slicing run 24/7. Because factories need uninterrupted baseload heat, fossil plants still carry the load while the solar panels are being built.',
      },
      {
        id: 'solar-frame',
        number: 3,
        label: 'Aluminum Frame & Glass',
        x: 24,
        y: 64,
        uncleanSource: 'Natural gas & coal electrolysis',
        material: 'Smelted aluminum & low-iron glass',
        carbonDebtKg: 2100,
        quantity: '190 kg glass & aluminum',
        explanation:
          'Aluminum smelting is nicknamed "solid electricity" for its huge power draw, while float glass furnaces burn natural gas continuously at 1,500 °C.',
      },
      {
        id: 'solar-silver',
        number: 4,
        label: 'Silver Paste & Petro-Plastics',
        x: 72,
        y: 52,
        uncleanSource: 'Diesel mining & petroleum polymers',
        material: 'Mined silver & EVA encapsulant',
        carbonDebtKg: 1100,
        quantity: '500 g silver + polymer backsheet',
        explanation:
          'Solar panels consume over 14% of global mined silver for conductive ribbons and wrap cells in petroleum-derived plastic sheets that complicate end-of-life recycling.',
      },
    ],
  },
  {
    id: 'wind',
    name: 'Wind Turbine',
    brochureClaim: 'Harvesting nothing but free, weightless air.',
    realityHeadline: 'Anchored by 1,000 tons of concrete, coal-steel, and petro-resin.',
    image: IMAGE_PATHS.wind,
    imageAlt: 'Giant fiberglass wind turbine blade hauled by a diesel heavy-duty truck past steel blast furnaces and concrete pads',
    unitEvaluated: '1 Onshore 3 MW Utility Turbine',
    totalUpfrontCo2Kg: 495000,
    fossilShareBuild: '92% fossil-derived steel, cement & diesel',
    paybackPeriod: '6 to 10 months of strong wind',
    honestContext:
      'Once spinning, a 3 MW turbine pays back its manufacturing carbon in under a year. Yet every blade replacement, access road, and steel tower still leans on fossil industry.',
    hotspots: [
      {
        id: 'wind-blade',
        number: 1,
        label: 'Fiberglass Epoxy Blades',
        x: 29,
        y: 52,
        uncleanSource: 'Crude oil petrochemicals',
        material: 'Thermoset epoxy resin & glass fiber',
        carbonDebtKg: 98000,
        quantity: '36 tons of composite blades',
        explanation:
          'Blades must resist hurricane loads for 20 years, so they are bonded with petroleum epoxy resins. Because thermosets cannot be easily melted down, retired blades frequently end up buried in landfills.',
      },
      {
        id: 'wind-diesel',
        number: 2,
        label: 'Heavy-Haul Diesel Convoy',
        x: 52,
        y: 72,
        uncleanSource: 'Diesel & marine bunker fuel',
        material: 'Multi-axle haulage & crane erection',
        carbonDebtKg: 54000,
        quantity: '18,000+ liters diesel fuel',
        explanation:
          'Moving 70-meter blades, 80-ton nacelles, and giant crawler cranes to remote ridges burns tens of thousands of liters of diesel before a single kilowatt is generated.',
      },
      {
        id: 'wind-steel',
        number: 3,
        label: 'Blast-Furnace Steel Tower',
        x: 78,
        y: 28,
        uncleanSource: 'Metallurgical coking coal',
        material: 'Structural tubular steel',
        carbonDebtKg: 218000,
        quantity: '260 tons of steel',
        explanation:
          'Roughly 70% of global steel is still forged in blast furnaces using metallurgical coal both for heat and as the chemical agent that strips oxygen from iron ore.',
      },
      {
        id: 'wind-concrete',
        number: 4,
        label: 'Portland Cement Foundation',
        x: 68,
        y: 66,
        uncleanSource: 'Coal/gas kilns + limestone calcination',
        material: 'Steel-reinforced concrete pad',
        carbonDebtKg: 125000,
        quantity: '1,100 tons of concrete',
        explanation:
          'Keeping a 100-meter tower upright requires a subterranean concrete block the size of a swimming pool. Making cement releases CO2 both from fuel heat and chemically from crushed limestone.',
      },
    ],
  },
  {
    id: 'ev',
    name: 'Electric Vehicle',
    brochureClaim: 'Zero tailpipe emissions from the first mile you drive.',
    realityHeadline: 'Zero tailpipe—just a remote smokestack and an open-pit mine.',
    image: IMAGE_PATHS.ev,
    imageAlt: 'White electric vehicle charging in the foreground with transmission towers, lithium evaporation ponds, and thermal smokestacks behind it',
    unitEvaluated: '1 Mid-Size 75 kWh Electric SUV',
    totalUpfrontCo2Kg: 16200,
    fossilShareBuild: '60% global grid electricity still fossil-powered',
    paybackPeriod: '1.8 to 4.5 years vs. gas car (grid dependent)',
    honestContext:
      'On cleaner grids, EVs cut lifetime emissions by 50–70% compared to gas cars. On coal-heavy grids, charging an EV shifts pollution from city streets to rural power plants.',
    hotspots: [
      {
        id: 'ev-charger',
        number: 1,
        label: 'Wall Socket Reality',
        x: 19,
        y: 65,
        uncleanSource: 'Coal & natural gas grid mix',
        material: 'Delivered AC/DC charging power',
        carbonDebtKg: 4200,
        quantity: 'First 30,000 km on average grid',
        explanation:
          'An EV is only as clean as the power plants feeding its outlet. In evening hours when commuters plug in, natural gas and coal plants supply the bulk of marginal electricity.',
      },
      {
        id: 'ev-battery',
        number: 2,
        label: 'Lithium-Ion Battery Pack',
        x: 56,
        y: 73,
        uncleanSource: 'Diesel mining & coal-powered cell plants',
        material: 'Lithium, nickel, cobalt, graphite & copper',
        carbonDebtKg: 8900,
        quantity: '450 kg battery pack (250 tons ore mined)',
        explanation:
          'Producing a single EV battery starts the car off with roughly double the manufacturing carbon debt of a comparable gasoline car before it ever leaves the dealership.',
      },
      {
        id: 'ev-ponds',
        number: 3,
        label: 'Brine Extraction & Mining',
        x: 82,
        y: 59,
        uncleanSource: 'Diesel pumps & industrial soda ash',
        material: 'Lithium carbonate & rare earths',
        carbonDebtKg: 1900,
        quantity: '2 million liters water per ton lithium',
        explanation:
          'Extracting battery-grade lithium from arid salt flats or hard-rock spodumene mines consumes massive water and diesel transport across global processing supply chains.',
      },
      {
        id: 'ev-smokestack',
        number: 4,
        label: 'Baseload Thermal Plants',
        x: 73,
        y: 35,
        uncleanSource: 'Coal & combined-cycle natural gas',
        material: 'Peak evening charging generation',
        carbonDebtKg: 1200,
        quantity: 'Grid transmission & charging losses (~12%)',
        explanation:
          'Roughly 10–15% of electricity is lost as heat across transmission lines and AC-to-DC battery charging—meaning power plants must burn extra fuel for every mile stored.',
      },
    ],
  },
  {
    id: 'hydrogen',
    name: 'Hydrogen Fuel',
    brochureClaim: 'Its only exhaust is pure, drinkable water vapor.',
    realityHeadline: '96% of today’s hydrogen is literally reformed fossil fuel.',
    image: IMAGE_PATHS.hydrogen,
    imageAlt: 'Silver H2 storage tanks connected to natural gas steam-methane reforming petrochemical towers',
    unitEvaluated: '1 Ton of Commercial Hydrogen Fuel',
    totalUpfrontCo2Kg: 10500,
    fossilShareBuild: '96% natural gas & coal feedstock globally',
    paybackPeriod: 'Never pays back if produced as Grey Hydrogen',
    honestContext:
      'True "Green Hydrogen" split with renewable electricity exists, but represents under 1% of supply today—and loses ~65% of its input electricity in conversion and compression.',
    hotspots: [
      {
        id: 'h2-tanks',
        number: 1,
        label: 'High-Pressure H2 Storage',
        x: 34,
        y: 66,
        uncleanSource: 'Fossil grid compression power',
        material: '700-bar steel & carbon-fiber tanks',
        carbonDebtKg: 1400,
        quantity: '15% energy lost just compressing gas',
        explanation:
          'Hydrogen is the lightest molecule in the universe. Squeezing it to 700 times atmospheric pressure—or chilling it to -253 °C—drains huge amounts of grid electricity.',
      },
      {
        id: 'h2-reformer',
        number: 2,
        label: 'Steam-Methane Reformer',
        x: 68,
        y: 42,
        uncleanSource: 'Natural gas (CH4) + high-temp steam',
        material: 'Grey hydrogen synthesis',
        carbonDebtKg: 7300,
        quantity: '3.5 tons natural gas per ton H2',
        explanation:
          'Over three-quarters of global hydrogen is stripped directly from natural gas using 900 °C steam, venting roughly 9–10 kg of CO2 for every 1 kg of "clean" hydrogen produced.',
      },
      {
        id: 'h2-pipes',
        number: 3,
        label: 'Fugitive Methane Leaks',
        x: 84,
        y: 68,
        uncleanSource: 'Unburned natural gas leakage',
        material: 'Upstream wells & pipeline transport',
        carbonDebtKg: 1800,
        quantity: 'Methane traps 80x more heat (20-yr)',
        explanation:
          'Even "Blue Hydrogen" with carbon capture struggles with leaky upstream natural gas wells and pipelines, releasing potent methane before the gas even reaches the refinery.',
      },
    ],
  },
];

export type WeatherScenarioId = 'sunny_breezy' | 'calm_evening' | 'cloudy_winter' | 'heatwave';

export interface WeatherScenario {
  id: WeatherScenarioId;
  label: string;
  summary: string;
  solarMultiplier: number;
  windMultiplier: number;
  demandMultiplier: number;
  windBase: number;
}

export const WEATHER_SCENARIOS: WeatherScenario[] = [
  {
    id: 'sunny_breezy',
    label: 'Sunny & Breezy',
    summary: 'Midday solar surges, yet sunset still triggers an evening gas ramp.',
    solarMultiplier: 1.0,
    windMultiplier: 0.9,
    demandMultiplier: 1.0,
    windBase: 0.35,
  },
  {
    id: 'calm_evening',
    label: 'Calm Still Air',
    summary: 'Low wind speeds leave batteries drained fast once the sun drops.',
    solarMultiplier: 0.85,
    windMultiplier: 0.22,
    demandMultiplier: 1.05,
    windBase: 0.08,
  },
  {
    id: 'cloudy_winter',
    label: 'Cloudy Winter',
    summary: 'Short gray days crush solar output while electric heating spikes demand.',
    solarMultiplier: 0.25,
    windMultiplier: 0.55,
    demandMultiplier: 1.25,
    windBase: 0.2,
  },
  {
    id: 'heatwave',
    label: 'Heatwave Peak',
    summary: 'Air conditioners roar past sunset, forcing fossil peakers to full throttle.',
    solarMultiplier: 1.05,
    windMultiplier: 0.3,
    demandMultiplier: 1.38,
    windBase: 0.1,
  },
];

export interface MythCase {
  id: string;
  claim: string;
  sourceContext: string;
  correctAnswer: 'illusion' | 'nuanced';
  verdictTitle: string;
  hiddenSource: string;
  explanation: string;
  keyStat: string;
}

export const MYTH_CASES: MythCase[] = [
  {
    id: 'myth-1',
    claim: '“My company runs on 100% renewable energy 24/7 because we bought green certificates.”',
    sourceContext: 'Corporate Sustainability Report',
    correctAnswer: 'illusion',
    verdictTitle: 'Accounting Illusion',
    hiddenSource: 'Local coal & gas grid at night',
    explanation:
      'Renewable Energy Certificates (RECs) let companies match annual total kWh on paper—like buying midday desert solar to "cancel out" running a data center on coal power at 2 AM.',
    keyStat: 'Paper matching ≠ real-time clean electrons',
  },
  {
    id: 'myth-2',
    claim: '“Electric cars still cause carbon emissions, but usually emit less over their full lifetime than gas cars.”',
    sourceContext: 'Lifecycle Engineering Audit',
    correctAnswer: 'nuanced',
    verdictTitle: 'Grounded Reality',
    hiddenSource: 'Battery mining & fossil charging (initially higher)',
    explanation:
      'Yes! EVs start with a higher manufacturing carbon debt from battery mining and coal-powered factories, but electric motors are ~3x more efficient than combustion engines, overtaking gas cars after 2–4 years on most grids.',
    keyStat: '50–70% lower lifetime CO2 on mixed grids',
  },
  {
    id: 'myth-3',
    claim: '“Biomass wood-pellet power plants are clean, carbon-neutral renewable energy.”',
    sourceContext: 'Utility Green-Power Brochure',
    correctAnswer: 'illusion',
    verdictTitle: 'Smokestack Illusion',
    hiddenSource: 'Clear-cut timber, diesel shipping & chimney CO2',
    explanation:
      'Burning wood pellets actually emits MORE CO2 per kWh at the smokestack than coal! It is only labeled "carbon neutral" under rules assuming newly planted trees will reabsorb that carbon 40–100 years later.',
    keyStat: '~1.1x to 1.5x smokestack CO2 of coal per kWh',
  },
  {
    id: 'myth-4',
    claim: '“Wind turbines cannot even exist without metallurgical coal, concrete, and crude oil.”',
    sourceContext: 'Industrial Materials Supply Chain',
    correctAnswer: 'nuanced',
    verdictTitle: 'Grounded Reality',
    hiddenSource: 'Coking coal steel, cement kilns & epoxy resin',
    explanation:
      'Today’s industrial supply chain depends on coal blast furnaces for steel towers, oil-derived resins for blades, and synthetic gear lubricants. Green steel exists in pilot plants, not yet at global scale.',
    keyStat: '~220 tons of coking coal per 3 MW turbine',
  },
  {
    id: 'myth-5',
    claim: '“Hydrogen fuel-cell vehicles are completely clean because only water comes out of the exhaust pipe.”',
    sourceContext: 'Auto Show Marketing Banner',
    correctAnswer: 'illusion',
    verdictTitle: 'Tailpipe Illusion',
    hiddenSource: 'Natural gas steam-methane reforming',
    explanation:
      'Over 95% of hydrogen fuel is currently manufactured by heating natural gas with steam, releasing ~10 kg of CO2 per kg of hydrogen at the refinery—before the driver ever turns the key.',
    keyStat: '<1% of global hydrogen is made with renewables',
  },
  {
    id: 'myth-6',
    claim: '“Solar panels never generate more energy than it took to manufacture them.”',
    sourceContext: 'Viral Social Media Rumor',
    correctAnswer: 'illusion',
    verdictTitle: 'Reverse Myth (Illusion)',
    hiddenSource: 'Upfront coal smelting is real, but repaid in ~2 years',
    explanation:
      'While solar manufacturing truly relies heavily on coal-powered polysilicon furnaces today, modern panels generate back their entire manufacturing energy in 1 to 3 years—and run for 25+ years.',
    keyStat: '8x to 15x energy returned on energy invested',
  },
];
