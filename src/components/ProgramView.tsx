import React, { useState } from 'react';
import { TrainingProgram, DailyWorkout } from '../types/basketball';
import {
  Play,
  CheckCircle2,
  Clock,
  Coffee,
  ChevronDown,
  ChevronUp,
  Info
} from 'lucide-react';
import {
  AnimatedProgressBar,
  AnimatedTabList,
  TextReveal
} from './ui/MotionPrimitives';

interface ProgramViewProps {
  program: TrainingProgram;
  onStartWorkout: (workout: DailyWorkout) => void;
}

export const ProgramView: React.FC<ProgramViewProps> = ({
  program,
  onStartWorkout
}) => {
  const [selectedWeekNumber, setSelectedWeekNumber] = useState(1);
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<string | null>(null);

  const currentWeek =
    program.weeks.find((w) => w.weekNumber === selectedWeekNumber) || program.weeks[0];

  const weekWorkouts = currentWeek ? currentWeek.days.filter((d) => !d.isRestDay) : [];
  const weekDone = weekWorkouts.filter((d) => d.completed).length;
  const weekPct = weekWorkouts.length > 0 ? Math.round((weekDone / weekWorkouts.length) * 100) : 0;

  const toggleExpand = (id: string) => {
    setExpandedWorkoutId(expandedWorkoutId === id ? null : id);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Program Header */}
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6">
        <span className="text-xs font-semibold text-[#FF7A00] block mb-1">
          4-Week Structured Blueprint
        </span>
        <TextReveal>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
            {program.title}
          </h1>
        </TextReveal>
        <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-2xl">
          {program.description}
        </p>

        {program.coachingPhilosophy && (
          <div className="mt-4 p-4 rounded-xl bg-[#0F0F12] border border-white/[0.07] text-xs text-gray-300 leading-relaxed">
            <span className="font-semibold text-[#FF7A00] block mb-1">Performance Philosophy</span>
            “{program.coachingPhilosophy}”
          </div>
        )}
      </div>

      {/* Animated Week Selector Tabs */}
      <div className="overflow-x-auto pb-1">
        <AnimatedTabList
          layoutId="program-week-tabs"
          activeTab={String(selectedWeekNumber)}
          onChange={(id) => setSelectedWeekNumber(Number(id))}
          className="w-full grid grid-cols-4"
          tabs={program.weeks.map((week) => {
            const completedInWeek = week.days.filter((d) => !d.isRestDay && d.completed).length;
            const totalInWeek = week.days.filter((d) => !d.isRestDay).length;
            return {
              id: String(week.weekNumber),
              label: `Week ${week.weekNumber}`,
              meta: `${completedInWeek}/${totalInWeek}`
            };
          })}
        />
      </div>

      {/* Selected Week Overview Card */}
      {currentWeek && (
        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-[#FF7A00]">Phase Focus</span>
              <h2 className="text-xl font-extrabold text-white tracking-tight">
                {currentWeek.theme}
              </h2>
            </div>
            <span className="text-xs font-mono text-gray-400 tabular-nums">
              {weekDone}/{weekWorkouts.length} sessions completed ({weekPct}%)
            </span>
          </div>

          <AnimatedProgressBar percent={weekPct} heightClass="h-1.5" />

          <p className="text-xs text-gray-300 leading-relaxed">{currentWeek.overview}</p>

          <div className="p-3 rounded-xl bg-[#0F0F12] border border-white/[0.06] text-xs text-gray-300 flex items-center gap-2">
            <Info className="w-4 h-4 text-[#FF7A00] shrink-0" />
            <span>
              <strong className="text-white">Weekly Objective:</strong> {currentWeek.focus}
            </span>
          </div>
        </div>
      )}

      {/* 7-Day Schedule */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-gray-400 px-1">
          Week {selectedWeekNumber} Training Schedule · 7 Days
        </h3>

        {currentWeek?.days.map((day) => {
          const isExpanded = expandedWorkoutId === day.id;
          return (
            <div
              key={day.id}
              className={`rounded-2xl border transition-colors ${
                day.completed
                  ? 'bg-[#121916] border-emerald-500/25'
                  : day.isRestDay
                  ? 'bg-[#111216] border-white/[0.06]'
                  : 'bg-[#141417] border-white/[0.08]'
              }`}
            >
              <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                      day.completed
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : day.isRestDay
                        ? 'bg-white/[0.04] text-gray-400 border border-white/[0.08]'
                        : 'bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30'
                    }`}
                  >
                    {day.completed ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : day.isRestDay ? (
                      <Coffee className="w-4 h-4" />
                    ) : (
                      <span>D{day.dayNumber}</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>Day {day.dayNumber}</span>
                      {day.isRestDay && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-sky-400 font-medium">Rest & Recovery</span>
                        </>
                      )}
                      {day.completed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-400 font-medium">Completed</span>
                        </>
                      )}
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-white tracking-tight mt-0.5 truncate">
                      {day.title}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="hidden sm:flex items-center gap-1 text-xs text-gray-400 font-mono tabular-nums mr-1">
                    <Clock className="w-3.5 h-3.5 text-gray-500" />
                    <span>{day.estimatedDurationMinutes}m</span>
                  </div>

                  {!day.isRestDay && (
                    <button
                      type="button"
                      onClick={() => onStartWorkout(day)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 nr-btn-press ${
                        day.completed
                          ? 'bg-[#1F1F25] hover:bg-[#2A2A32] text-gray-200 border border-white/10'
                          : 'bg-[#FF7A00] hover:bg-[#ff8c1a] text-black'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{day.completed ? 'Replay' : 'Start'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleExpand(day.id)}
                    aria-expanded={isExpanded}
                    aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
                    className="p-2 text-gray-400 hover:text-white rounded-lg nr-btn-press"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-5 pt-3 border-t border-white/[0.06] space-y-4">
                  <div>
                    <span className="text-xs font-semibold text-[#FF7A00] block mb-1">
                      Session Rationale
                    </span>
                    <p className="text-xs text-gray-300 leading-relaxed">{day.rationale}</p>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-gray-400 block mb-2">
                      Included Drills ({day.exercises.length})
                    </span>
                    <div className="space-y-2">
                      {day.exercises.map((drill, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-[#0F0F12] border border-white/[0.06] flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-gray-500 font-mono font-bold text-[11px] tabular-nums">
                              0{idx + 1}
                            </span>
                            <div>
                              <span className="text-white font-semibold">{drill.name}</span>
                              <span className="text-gray-400 text-[11px] block">
                                {drill.category.replace('_', ' ')} · {drill.sets} sets × {drill.reps}
                              </span>
                            </div>
                          </div>
                          <span className="text-[11px] font-mono text-gray-400 tabular-nums">
                            {drill.restSeconds}s rest
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {!day.isRestDay && (
                    <button
                      type="button"
                      onClick={() => onStartWorkout(day)}
                      className="w-full py-3 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs flex items-center justify-center gap-1.5 nr-btn-press"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{day.completed ? 'Replay Workout' : 'Launch Workout Player'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
