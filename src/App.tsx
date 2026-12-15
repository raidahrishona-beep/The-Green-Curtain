import { ArrowUp } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { CurtainPeelHero } from './components/CurtainPeelHero';
import { MachineDissector } from './components/MachineDissector';
import { GridSimulator } from './components/GridSimulator';
import { MythBusterGame } from './components/MythBusterGame';

export default function App() {
  const handleJumpToQuiz = () => {
    const el = document.getElementById('myths');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F7FAF8] text-[#111916]">
      <Navbar onJumpToQuiz={handleJumpToQuiz} />

      <main>
        <CurtainPeelHero />
        <MachineDissector />
        <GridSimulator />
        <MythBusterGame />

        {/* Calm Editorial Closing Takeaway */}
        <section className="bg-[#F7FAF8] py-16 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-medium tracking-wide text-[#475650]">
                  The Takeaway <span aria-hidden="true" className="mx-1.5">·</span> Lower Carbon, Not Zero Carbon
                </p>
                <h2
                  className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#111916] sm:text-3xl"
                  style={{ textWrap: 'balance' }}
                >
                  Calling energy “clean” hides the real engineering work left to do.
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#3E4C46]">
                  Renewables dramatically cut lifetime emissions compared to burning coal or oil directly—that part is real. What’s an illusion is pretending wind, solar, and batteries exist outside the fossil economy. Until steelmaking, cement kilns, mining trucks, and 24/7 grid storage are decarbonized too, every clean machine still carries a fossil shadow.
                </p>
              </div>

              <div className="lg:col-span-5 lg:pl-8 border-t border-[#D8E2DC] pt-6 lg:border-t-0 lg:border-l lg:pt-0 space-y-4">
                <div>
                  <p className="font-display text-sm font-semibold text-[#111916]">
                    1. Count the full lifecycle
                  </p>
                  <p className="mt-0.5 text-sm text-[#475650]">
                    Mining, smelting, shipping, and disposal belong on the same ledger as tailpipe exhaust.
                  </p>
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-[#111916]">
                    2. Measure hourly, not annually
                  </p>
                  <p className="mt-0.5 text-sm text-[#475650]">
                    A grid needs power at 8 PM in winter, not just surplus solar at noon in July.
                  </p>
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-[#111916]">
                    3. Decarbonize heavy industry
                  </p>
                  <p className="mt-0.5 text-sm text-[#475650]">
                    Clean power only becomes truly clean when coal-free steel, cement, and silicon build it.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#D8E2DC] bg-[#F7FAF8] py-8">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="text-xs text-[#54645E]">
            <span className="font-display font-semibold text-[#111916]">The Green Curtain</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Interactive Lifecycle & Grid Literacy Guide</span>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-[#475650]">
            <a href="#curtain" className="hover:text-[#111916] whitespace-nowrap">Curtain Peel</a>
            <a href="#dissector" className="hover:text-[#111916] whitespace-nowrap">Dissector</a>
            <a href="#simulator" className="hover:text-[#111916] whitespace-nowrap">Grid Lab</a>
            <button
              type="button"
              onClick={handleScrollTop}
              className="inline-flex items-center gap-1 text-[#111916] hover:text-[#0B7A58] whitespace-nowrap cursor-pointer"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
