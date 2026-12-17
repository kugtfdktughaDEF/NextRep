import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Film, Layers, Lock } from 'lucide-react';
import { PLANNED_FILM_CATEGORIES } from '../types/filmStudy';
import {
  StaggerContainer,
  StaggerItem,
  TextReveal,
  TiltCard
} from './ui/MotionPrimitives';

interface FilmStudyComingSoonViewProps {
  onBackToDashboard: () => void;
}

export const FilmStudyComingSoonView: React.FC<FilmStudyComingSoonViewProps> = ({
  onBackToDashboard
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <StaggerContainer className="space-y-6 pb-20 lg:pb-8">
      {/* Main Hero Card */}
      <StaggerItem>
        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6 sm:p-8 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Editorial Content */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                <span className="text-[#FF7A00] uppercase tracking-wider">Coming Soon</span>
                <span className="text-gray-600" aria-hidden="true">·</span>
                <span className="text-gray-400">NEXTREP Film Study Module</span>
              </div>

              <TextReveal>
                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-none">
                  FILM STUDY
                </h1>
              </TextReveal>

              <div className="space-y-3 text-sm sm:text-base text-gray-300 leading-relaxed max-w-xl">
                <p className="text-white font-semibold">
                  Study the game. Understand the details. Improve your basketball IQ.
                </p>
                <p className="text-gray-400 text-sm">
                  NEXTREP Film Study is being developed to bring professional basketball video analysis and learning resources directly into your development journey.
                </p>
              </div>

              {/* Status & Under Development Notice */}
              <div className="p-4 rounded-xl bg-[#0F0F12] border border-white/[0.07] flex items-start gap-3 max-w-xl">
                <Lock className="w-4 h-4 text-[#FF7A00] shrink-0 mt-0.5" />
                <div className="text-xs text-gray-400 leading-relaxed">
                  <span className="text-gray-200 font-semibold block mb-0.5">
                    Feature Under Active Development
                  </span>
                  Interactive video breakdowns, player references, and tactical playback controls are currently paused while our video database and learning modules are finalized.
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs tracking-wide nr-btn-press"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Return to Training</span>
                </button>
                <span className="text-xs text-gray-400 font-medium">
                  8 film categories · Position-indexed library planned
                </span>
              </div>
            </div>

            {/* Right Basketball Court Blueprint Visual */}
            <div className="lg:col-span-5">
              <div className="bg-[#0F0F12] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between aspect-[4/3]">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span className="flex items-center gap-1.5 font-semibold text-gray-200">
                    <Film className="w-4 h-4 text-[#FF7A00]" />
                    <span>Half-Court Tactical Canvas</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#FF7A00]">COMING SOON</span>
                </div>

                {/* Custom SVG Basketball Half-Court Geometry */}
                <svg
                  viewBox="0 0 320 210"
                  className="w-full h-auto my-2"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Court boundary */}
                  <rect
                    x="12"
                    y="12"
                    width="296"
                    height="186"
                    rx="6"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="1.5"
                  />
                  {/* Three-point arc */}
                  <motion.path
                    d="M 42 12 L 42 66 C 42 135 278 135 278 66 L 278 12"
                    stroke="rgba(255, 122, 0, 0.55)"
                    strokeWidth="1.75"
                    initial={shouldReduceMotion ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  />
                  {/* Key / Paint */}
                  <rect
                    x="110"
                    y="12"
                    width="100"
                    height="96"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="1.5"
                  />
                  {/* Free throw circle */}
                  <circle
                    cx="160"
                    cy="108"
                    r="34"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  {/* Backboard & Rim */}
                  <line
                    x1="138"
                    y1="26"
                    x2="182"
                    y2="26"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="2.5"
                  />
                  <circle cx="160" cy="36" r="7" stroke="#FF7A00" strokeWidth="2" />
                  {/* Tactical movement path */}
                  <motion.path
                    d="M 76 142 Q 112 96 154 74"
                    stroke="#FF7A00"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.2 }}
                    animate={{ pathLength: 1, opacity: 0.9 }}
                    transition={{ duration: 1.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <circle cx="76" cy="142" r="5" fill="#FF7A00" />
                  <circle cx="236" cy="128" r="5" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
                </svg>

                <div className="flex items-center justify-between text-[11px] text-gray-400 border-t border-white/[0.06] pt-3">
                  <span>Player Breakdowns · Spacing Reads</span>
                  <span className="font-mono text-gray-300">Video Hub</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>

      {/* Planned Categories Preview */}
      <StaggerItem>
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#FF7A00]" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Planned Film Study Categories
              </h2>
            </div>
            <span className="text-xs text-gray-400">Preview of upcoming library</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {PLANNED_FILM_CATEGORIES.map((item, idx) => (
              <TiltCard
                key={item.category}
                className="bg-[#141417] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-gray-500 font-mono mb-1.5">
                    <span>0{idx + 1}</span>
                    <span>Planned</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{item.category}</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-white/[0.06] text-[11px] text-gray-400">
                  {item.focusAreas.join(' · ')}
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </StaggerItem>
    </StaggerContainer>
  );
};
