import React, { useState } from 'react';
import { 
  Flame, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Clock, 
  Building2, 
  BookOpen, 
  Activity, 
  ChevronDown, 
  ChevronUp, 
  Play
} from 'lucide-react';

interface LandingPageViewProps {
  onEnterApp: () => void;
  onOpenPaywall: () => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({
  onEnterApp,
  onOpenPaywall
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const faqs = [
    {
      q: 'Do I need access to a full basketball court or rim?',
      a: 'No. Every single drill in the NEXTREP database includes an apartment-friendly or home adaptation. If you do not have a hoop or cannot make noise, the app provides silent mat ball manipulation, wall taps, seated form shooting, and deceleration footwork line drills.'
    },
    {
      q: 'How does the program adapt to my position?',
      a: 'A Point Guard requires pick-and-roll pacing, deceleration pull-ups, and live vision under pressure. A Center or Power Forward requires short-roll decision making, hook shot footwork, and rim protection verticality without fouling. The system adjusts drill prescription based on your specific court position and goals.'
    },
    {
      q: 'Is this a recurring subscription or a one-time purchase?',
      a: 'NEXTREP is strictly a one-time purchase (€19.99 early bird / €24.99 standard). There are no monthly fees, no hidden renewals, and no paywalled features. You receive full lifetime access to your 4-week cycle and interactive workbook.'
    },
    {
      q: 'What if I have an ankle sprain or jumper\'s knee?',
      a: 'During onboarding, you can specify physical limitations or exercises to avoid. The generator prioritizes low-impact, joint-protective alternatives and reminds you to never train through sharp joint pain.'
    },
    {
      q: 'Can I print or export my training workbook?',
      a: 'Yes. The interactive workbook contains a dedicated print/PDF layout so you can take a physical notebook to the court or save a digital PDF snapshot of your 4-week progression.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#111111]/90 backdrop-blur-md border-b border-[#222222] px-4 safe-area-pt pb-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <img
              src="/icon.svg"
              alt="NEXTREP Logo"
              className="w-8 h-8 rounded-lg shadow-lg shadow-[#FF7A00]/20 object-contain shrink-0"
            />
            <span className="font-extrabold text-xl tracking-wider text-white">NEXTREP</span>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={onEnterApp}
              className="text-xs font-bold text-gray-300 hover:text-white px-3 py-2 transition-colors"
            >
              Enter Dashboard
            </button>
            <button
              onClick={onOpenPaywall}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-extrabold text-xs tracking-wider transition-all shadow-md shadow-[#FF7A00]/25"
            >
              Get Access €19.99
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-4 pt-16 pb-20 overflow-hidden">
        {/* Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#FF7A00]/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#1C1C1C] border border-[#2F2F2F] text-xs font-bold text-gray-300">
            <Flame className="w-4 h-4 text-[#FF7A00]" />
            <span>Structured 4-Week Basketball Performance System</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.08]">
            TRAIN LIKE A PRO.<br />
            <span className="text-[#FF7A00]">CALIBRATED FOR YOUR COURT.</span>
          </h1>

          <p className="text-base sm:text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Eliminate guesswork with a position-specific, progressive 4-week basketball development protocol. Adapted directly to your schedule, available equipment, and court environment.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={onEnterApp}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-extrabold text-sm tracking-wider transition-all shadow-xl shadow-[#FF7A00]/30 flex items-center justify-center space-x-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>START FREE ONBOARDING</span>
            </button>

            <button
              onClick={onOpenPaywall}
              className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-[#1C1C1C] hover:bg-[#252525] border border-[#333333] text-gray-200 font-bold text-sm transition-colors flex items-center justify-center space-x-2"
            >
              <span>ONE-TIME PURCHASE €19.99</span>
              <ArrowRight className="w-4 h-4 text-[#FF7A00]" />
            </button>
          </div>

          <div className="flex items-center justify-center space-x-6 text-xs text-gray-400 pt-4">
            <span className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#FF7A00]" />
              <span>No Monthly Subscription</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <Building2 className="w-4 h-4 text-[#FF7A00]" />
              <span>Apartment-Friendly Mods</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-[#FF7A00]" />
              <span>100% Mobile Optimized</span>
            </span>
          </div>
        </div>
      </section>

      {/* What You Receive Grid */}
      <section className="px-4 py-16 bg-[#161616] border-y border-[#262626]">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF7A00]">
              COMPLETE DEVELOPMENT ARSENAL
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              EVERYTHING YOU NEED TO TRANSFORM YOUR GAME
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-xl mx-auto">
              Not a random list of drills. A synchronized training system engineered to transfer to live competition.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/30 flex items-center justify-center text-[#FF7A00]">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Interactive Workout Player</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Step-by-step drill instructions, exact set and repetition counts, interactive completion checkboxes, and an automated rest interval timer.
              </p>
            </div>

            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-900/30 border border-blue-700/40 flex items-center justify-center text-blue-400">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Apartment & Low-Noise Modes</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Living in an apartment or don't have hoop access? Toggle instant silent variations with plastic bag dribble wraps, mat footwork, and seated form reps.
              </p>
            </div>

            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-900/30 border border-purple-700/40 flex items-center justify-center text-purple-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Printable Player Workbook</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Document starting baseline evaluations, weekly mental breakthroughs, obstacle reviews, and print an export-ready PDF journal to take to the gym.
              </p>
            </div>

            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-900/30 border border-emerald-700/40 flex items-center justify-center text-emerald-400">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Honest Skill Test Suite</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Test your 100 Free Throws, 30-Second Pound Dribble, and Lane Agility. No fabricated stats—only genuine logged progress.
              </p>
            </div>

            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-900/30 border border-amber-700/40 flex items-center justify-center text-amber-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Position-Specific Tuning</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Customized for PG, SG, SF, PF, or C. Every workout includes an explicit coaching rationale explaining why each drill supports your gameplay.
              </p>
            </div>

            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/20 border border-[#FF7A00]/40 flex items-center justify-center text-[#FF7A00]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-white">Zero Subscription Lock-In</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                One-time payment of €19.99–€24.99 grants lifetime access. Reset and replay the 4-week program whenever preparing for a new season.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How the Process Works */}
      <section className="px-4 py-16">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF7A00]">
              THE 4-STEP PROTOCOL
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              HOW NEXTREP WORKS
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              { num: '01', title: 'Player Profile', desc: 'Input your position, experience level, equipment, and weekly schedule.' },
              { num: '02', title: 'Custom 4-Week Plan', desc: 'The engine generates progressive daily workouts with clear coaching rationales.' },
              { num: '03', title: 'Execute Sessions', desc: 'Follow drills on your phone with automated rest timers and check off your sets.' },
              { num: '04', title: 'Measure & Transform', desc: 'Track skill benchmarks and review your 4-week workbook transformation.' }
            ].map((step, idx) => (
              <div key={idx} className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-2xl p-5 space-y-2">
                <span className="text-2xl font-black text-[#FF7A00] font-mono">{step.num}</span>
                <h4 className="text-sm font-bold text-white">{step.title}</h4>
                <p className="text-xs text-gray-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section with Side-by-Side Tiers */}
      <section className="px-4 py-16 bg-[#161616] border-t border-[#262626]">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF7A00]">
              TRANSPARENT ONE-TIME PRICING
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              CHOOSE YOUR DEVELOPMENT PATHWAY
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-md mx-auto">
              Start with free onboarding preview. Unlock lifetime access with zero monthly subscriptions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
            {/* CORE PLAN €19.99 */}
            <div className="bg-[#1C1C1C] border border-[#2E2E2E] rounded-3xl p-6 sm:p-7 text-left space-y-5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                  ESSENTIAL BLOCK
                </span>
                <h3 className="text-xl font-black text-white tracking-tight">
                  NEXTREP CORE
                </h3>
                <div className="flex items-baseline space-x-1.5 my-3">
                  <span className="text-3xl sm:text-4xl font-black text-white font-mono">€19.99</span>
                  <span className="text-xs text-gray-500">one-time</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed mb-4">
                  The complete 4-week position-specific developmental roadmap.
                </p>

                <div className="space-y-2 text-xs text-gray-300">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
                    <span>Personalized 4-Week Training Blueprint</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
                    <span>Interactive Workout Player with Rest Timer</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
                    <span>Set Checklists & Workout History Log</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
                    <span>Multi-Device Browser Persistence</span>
                  </div>
                </div>
              </div>

              <button
                onClick={onOpenPaywall}
                className="w-full py-3.5 rounded-2xl bg-[#262626] hover:bg-[#333333] border border-[#383838] text-gray-200 font-extrabold text-xs tracking-wider transition-colors"
              >
                SELECT CORE (€19.99)
              </button>
            </div>

            {/* PRO MASTERCLASS €24.99 */}
            <div className="bg-gradient-to-b from-[#22180e] to-[#171412] border-2 border-[#FF7A00] rounded-3xl p-6 sm:p-7 text-left space-y-5 flex flex-col justify-between relative shadow-2xl">
              <div className="absolute -top-3 right-5 bg-[#FF7A00] text-black text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-md">
                MOST POPULAR • BEST VALUE
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#FF7A00] block mb-1">
                  FULL ATHLETE SUITE
                </span>
                <h3 className="text-xl font-black text-white tracking-tight flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-[#FF7A00]" />
                  <span>PRO MASTERCLASS</span>
                </h3>
                <div className="flex items-baseline space-x-1.5 my-3">
                  <span className="text-3xl sm:text-4xl font-black text-[#FF7A00] font-mono">€24.99</span>
                  <span className="text-xs text-gray-400">one-time</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed mb-4">
                  Everything in Core, plus the complete tactical and biomechanical diagnostic system.
                </p>

                <div className="space-y-2 text-xs text-gray-200">
                  <div className="flex items-center space-x-2 text-white font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
                    <span>Everything in Core (€19.99)</span>
                  </div>
                  <div className="flex items-center space-x-2 text-purple-300 font-bold">
                    <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>AI Shot Doctor Biomechanical Diagnostic</span>
                  </div>
                  <div className="flex items-center space-x-2 text-blue-300 font-bold">
                    <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>Pro IQ Tactical Film Room Playbook</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
                    <span>Apartment-Friendly / Silent Drill Suite</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
                    <span>Official 4-Week Printable PDF Journal</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
                    <span>Unlimited Program Regenerations</span>
                  </div>
                </div>
              </div>

              <button
                onClick={onOpenPaywall}
                className="w-full py-3.5 rounded-2xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-black text-xs tracking-wider transition-all shadow-xl shadow-[#FF7A00]/25"
              >
                UNLOCK PRO MASTERCLASS (€24.99)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="px-4 py-16">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-1 mb-8">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF7A00]">
              CLEAR ANSWERS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              FREQUENTLY ASKED QUESTIONS
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-2xl overflow-hidden transition-all"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-white hover:text-[#FF7A00] transition-colors"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 text-xs text-gray-400 leading-relaxed border-t border-[#262626] pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#141414] border-t border-[#242424] px-4 py-10 text-xs text-gray-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <div className="flex items-center justify-center sm:justify-start space-x-2 font-black text-white text-base">
              <span>NEXTREP</span>
              <span className="text-gray-600">|</span>
              <span className="text-xs text-gray-400 font-normal">Basketball Performance Platform</span>
            </div>
            <p className="text-[11px] text-gray-500 mt-1">
              One-time purchase model (€19.99–€24.99). Built with athlete-first principles.
            </p>
          </div>

          <div className="flex items-center space-x-4 text-[11px] text-gray-400">
            <span>4-Week Training Protocol</span>
            <span>•</span>
            <span>14-Day Satisfaction Guarantee</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
