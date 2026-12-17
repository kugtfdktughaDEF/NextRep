import React, { useState } from 'react';
import {
  UserProfile,
  TrainingProgram,
  DailyWorkout
} from '../types/basketball';
import {
  Flame,
  Play,
  CheckCircle2,
  Calendar,
  CalendarRange,
  TrendingUp,
  BookOpen,
  Lightbulb,
  Clock,
  ChevronRight,
  Shield,
  Coffee,
  Brain,
  Film,
  Lock
} from 'lucide-react';
import { PRO_TIPS } from '../data/drillDatabase';
import { InstallBanner } from './InstallBanner';
import { RecoveryTipsCard } from './RecoveryTipsCard';
import { DailyReminderCard } from './DailyReminderCard';
import {
  AnimatedNumber,
  AnimatedProgressBar,
  StaggerContainer,
  StaggerItem,
  TextReveal,
  TiltCard
} from './ui/MotionPrimitives';
import type { TabKey } from './BottomNav';

interface DashboardViewProps {
  profile: UserProfile;
  program: TrainingProgram;
  streak: number;
  onStartWorkout: (workout: DailyWorkout) => void;
  onNavigateTab: (tab: TabKey) => void;
  onOpenPaywall: () => void;
  onOpenShotDoctor: () => void;
  onOpenFilmRoom: () => void;
  onOpenInstallModal: () => void;
  deferredPrompt?: any;
  onNativeInstall?: () => void;
  onCompleteRestDay?: (workout: DailyWorkout) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  program,
  streak,
  onStartWorkout,
  onNavigateTab,
  onOpenPaywall,
  onOpenShotDoctor,
  onOpenFilmRoom,
  onOpenInstallModal,
  deferredPrompt,
  onNativeInstall,
  onCompleteRestDay
}) => {
  const [previewRestDay, setPreviewRestDay] = useState(false);
  const isPaid = profile.isPaidUser;
  const isPro = profile.paidTier === 'pro_24';

  const allDays = program.weeks.flatMap((w) => w.days);
  const totalWorkoutDays = allDays.filter((d) => !d.isRestDay).length;
  const completedCount = allDays.filter((d) => !d.isRestDay && d.completed).length;

  const nextWorkout = allDays.find((d) => !d.completed) || allDays[allDays.length - 1];
  const currentWeekNumber = nextWorkout?.weekNumber || 1;
  const currentWeek =
    program.weeks.find((w) => w.weekNumber === currentWeekNumber) || program.weeks[0];

  const weekWorkouts = currentWeek ? currentWeek.days.filter((d) => !d.isRestDay) : [];
  const weekCompletedCount = weekWorkouts.filter((d) => d.completed).length;
  const weekProgressPct =
    weekWorkouts.length > 0 ? Math.round((weekCompletedCount / weekWorkouts.length) * 100) : 0;

  const nextRestDay = currentWeek?.days.find((d) => d.isRestDay && !d.completed);
  const isScheduledRestDay = nextWorkout?.isRestDay ?? false;
  const targetRestDay = isScheduledRestDay
    ? nextWorkout
    : nextRestDay ||
      allDays.find((d) => d.isRestDay) || {
        id: `w${currentWeekNumber}-rest`,
        weekNumber: currentWeekNumber,
        dayNumber: 2,
        title: 'Active Recovery & Mobility',
        focusArea: 'Joint Mobility, Hydration & Nervous System Reset',
        estimatedDurationMinutes: 15,
        isRestDay: true,
        rationale:
          'Active rest allows joints, tendons, and nervous systems to adapt while keeping movement patterns fluid.',
        exercises: [],
        completed: false
      };

  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
  );
  const dailyTip = PRO_TIPS[dayOfYear % PRO_TIPS.length];
  const showRestDayTips = isScheduledRestDay || previewRestDay;

  return (
    <StaggerContainer className="space-y-6 pb-20 lg:pb-8">
      {/* Install App / Add to Home Screen Banner */}
      <StaggerItem>
        <InstallBanner
          onOpenInstallModal={onOpenInstallModal}
          deferredPrompt={deferredPrompt}
          onNativeInstall={onNativeInstall}
        />
      </StaggerItem>

      {/* Free Preview Notification Banner */}
      {!isPaid && (
        <StaggerItem>
          <div className="bg-[#141417] border border-[#FF7A00]/50 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/40 flex items-center justify-center text-[#FF7A00] shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#FF7A00]">
                  Free Player Preview · {profile.position} Blueprint Ready
                </p>
                <h3 className="text-sm sm:text-base font-bold text-white mt-0.5">
                  Unlock Full 4-Week Program Access
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Enter your access password to unlock interactive timers, drills, and Shot Doctor diagnostics.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenPaywall}
              className="self-start sm:self-center px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs tracking-wide shrink-0 nr-btn-press"
            >
              Unlock Program
            </button>
          </div>
        </StaggerItem>
      )}

      {/* Hero Greeting Section */}
      <StaggerItem>
        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mb-1.5">
                <span className="text-[#FF7A00] font-semibold">{profile.position}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{profile.experience}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{profile.environment.replace('_', ' ')}</span>
              </div>
              <TextReveal>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Welcome back, {profile.name}
                </h1>
              </TextReveal>
              <p className="text-xs sm:text-sm text-gray-300 mt-1.5 max-w-xl leading-relaxed">
                Week {currentWeekNumber} Focus:{' '}
                <span className="text-white font-semibold">
                  {currentWeek?.focus || 'Foundation & Footwork'}
                </span>
              </p>
            </div>

            {/* Streak Metric */}
            <div className="flex items-center gap-3.5 bg-[#0F0F12] border border-white/[0.08] px-4 py-3 rounded-xl shrink-0">
              <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/30 flex items-center justify-center">
                <Flame className="w-5 h-5 text-[#FF7A00]" />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <AnimatedNumber value={streak} className="text-2xl font-extrabold text-white" />
                  <span className="text-xs font-semibold text-gray-400">
                    {streak === 1 ? 'day' : 'days'}
                  </span>
                </div>
                <span className="text-[11px] text-gray-400 font-medium block">Active streak</span>
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>

      {/* Scheduled Session Controls / Rest Day Switcher */}
      <StaggerItem>
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-gray-400">
            <span>
              {isScheduledRestDay
                ? 'Today · Scheduled Rest Day'
                : `Today · Week ${nextWorkout?.weekNumber}, Day ${nextWorkout?.dayNumber}`}
            </span>
            {isScheduledRestDay && (
              <span className="text-sky-400 flex items-center gap-1">
                <span aria-hidden="true">·</span>
                <Coffee className="w-3.5 h-3.5" />
                <span>Recovery Protocol</span>
              </span>
            )}
          </div>

          {!isScheduledRestDay && (
            <button
              type="button"
              onClick={() => setPreviewRestDay(!previewRestDay)}
              className={`text-xs font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-xl border nr-btn-press ${
                previewRestDay
                  ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                  : 'bg-[#141417] border-white/[0.08] text-gray-300 hover:text-white hover:border-white/20'
              }`}
            >
              <Coffee className="w-3.5 h-3.5 text-sky-400" />
              <span>{previewRestDay ? 'Show Today’s Drills' : 'Recovery Tips'}</span>
            </button>
          )}
        </div>
      </StaggerItem>

      {/* Main Focus: Today's Mission or Recovery Card */}
      <StaggerItem>
        {showRestDayTips && targetRestDay ? (
          <RecoveryTipsCard
            workout={targetRestDay}
            profile={profile}
            onStartMobilityFlow={onStartWorkout}
            onCompleteRestDay={onCompleteRestDay}
          />
        ) : nextWorkout ? (
          <TiltCard className="bg-[#141417] border border-[#FF7A00]/45 rounded-2xl p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 mb-1">
                  <span className="text-[#FF7A00]">Today’s Mission</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Week {nextWorkout.weekNumber}, Day {nextWorkout.dayNumber}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {nextWorkout.title}
                </h2>
              </div>

              <div className="flex items-center gap-1.5 bg-[#0F0F12] px-3 py-1.5 rounded-xl border border-white/[0.08] text-xs font-mono font-semibold text-gray-200 tabular-nums shrink-0">
                <Clock className="w-3.5 h-3.5 text-[#FF7A00]" />
                <span>{nextWorkout.estimatedDurationMinutes} min</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-300 mb-5 leading-relaxed max-w-2xl">
              {nextWorkout.rationale}
            </p>

            {/* Clean Drill Lineup */}
            <div className="mb-6">
              <span className="text-xs font-semibold text-gray-400 block mb-2">
                Drill Lineup ({nextWorkout.exercises.length} drills)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {nextWorkout.exercises.map((ex, idx) => (
                  <div
                    key={idx}
                    className="bg-[#0F0F12] border border-white/[0.06] px-3 py-2 rounded-xl text-xs text-gray-200 flex items-center gap-2"
                  >
                    <span className="text-[11px] font-mono font-bold text-[#FF7A00] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-medium truncate">{ex.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onStartWorkout(nextWorkout)}
                className="flex-1 py-3.5 px-6 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-sm tracking-wide flex items-center justify-center gap-2 nr-btn-press shadow-lg shadow-[#FF7A00]/20"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {!isPaid
                    ? 'Preview Day 1 Workout'
                    : nextWorkout.completed
                    ? 'Replay Session'
                    : 'Start Today’s Workout'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('program')}
                className="py-3.5 px-5 rounded-xl bg-[#1B1B20] hover:bg-[#23232A] border border-white/[0.09] text-gray-200 font-semibold text-xs flex items-center justify-center gap-1.5 nr-btn-press"
              >
                <span>View Full Week</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </TiltCard>
        ) : null}
      </StaggerItem>

      {/* Metrics & Progression Row */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Weekly Completion Progress */}
          <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-gray-400">
                  Week {currentWeekNumber} Progress
                </span>
                <span className="text-xs font-mono font-bold text-[#FF7A00] tabular-nums">
                  {weekCompletedCount}/{weekWorkouts.length} sessions
                </span>
              </div>

              <AnimatedProgressBar percent={weekProgressPct} />
            </div>

            <div className="flex items-center justify-between mt-3">
              <p className="text-xs text-gray-400">
                {weekProgressPct === 100
                  ? 'Week completed. Ready for next phase.'
                  : `${weekWorkouts.length - weekCompletedCount} session${
                      weekWorkouts.length - weekCompletedCount === 1 ? '' : 's'
                    } left`}
              </p>
              <AnimatedNumber
                value={weekProgressPct}
                suffix="%"
                className="text-xs font-mono font-bold text-white"
              />
            </div>
          </div>

          {/* Total Workouts Completed */}
          <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#0F0F12] border border-white/[0.07] flex items-center justify-center text-[#FF7A00] shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-white font-mono tabular-nums">
                <AnimatedNumber value={completedCount} />{' '}
                <span className="text-xs text-gray-500 font-sans font-normal">
                  / {totalWorkoutDays}
                </span>
              </div>
              <span className="text-xs font-semibold text-gray-400">Total Workouts Completed</span>
            </div>
          </div>

          {/* Upcoming Rest Day */}
          <button
            type="button"
            onClick={() => {
              setPreviewRestDay(true);
              window.scrollTo({ top: 180, behavior: 'smooth' });
            }}
            className="bg-[#141417] hover:bg-[#191A20] border border-white/[0.08] hover:border-sky-500/40 rounded-2xl p-5 flex items-center gap-4 text-left nr-btn-press group"
            title="View active recovery protocol"
          >
            <div className="w-11 h-11 rounded-xl bg-[#0F0F12] border border-white/[0.07] flex items-center justify-center text-sky-400 shrink-0">
              <Coffee className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors truncate">
                {nextRestDay
                  ? `Day ${nextRestDay.dayNumber} · Week ${nextRestDay.weekNumber}`
                  : 'Active Rest Programmed'}
              </div>
              <span className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                <span>Recovery Protocol</span>
                <ChevronRight className="w-3.5 h-3.5 text-sky-400" />
              </span>
            </div>
          </button>
        </div>
      </StaggerItem>

      {/* Pro Performance Tools: AI Shot Doctor & Film Study (Coming Soon) */}
      <StaggerItem>
        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-[#FF7A00]">
                Performance Intelligence Suite
              </span>
              <h3 className="text-lg font-extrabold text-white tracking-tight mt-0.5">
                Shot Diagnostics & Film Study
              </h3>
            </div>
            {!isPro && (
              <button
                type="button"
                onClick={onOpenPaywall}
                className="self-start sm:self-auto text-xs font-semibold text-[#FF7A00] hover:underline nr-btn-press"
              >
                Unlock Pro Suite (€24.99)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TiltCard
              onClick={onOpenShotDoctor}
              className="p-5 rounded-xl bg-[#0F0F12] border border-white/[0.07] hover:border-[#FF7A00]/45 cursor-pointer transition-colors space-y-2.5 group"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/30 flex items-center justify-center text-[#FF7A00]">
                  <Brain className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-gray-400 group-hover:text-white flex items-center gap-1 transition-colors">
                  <span>Diagnostic</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <h4 className="text-base font-bold text-white">AI Shot Doctor</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Identify front-rim misses, guide-hand interference, flat arc trajectories, and kinetic chain leaks with corrective drill fixes.
              </p>
            </TiltCard>

            <TiltCard
              onClick={onOpenFilmRoom}
              className="p-5 rounded-xl bg-[#0F0F12] border border-white/[0.07] hover:border-[#FF7A00]/45 cursor-pointer transition-colors space-y-2.5 group"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-[#FF7A00]">
                  <Film className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-[#FF7A00] flex items-center gap-1">
                  <span>Coming Soon</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <h4 className="text-base font-bold text-white">Film Study</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Basketball video breakdown & tactical learning hub under active development for NEXTREP athletes.
              </p>
            </TiltCard>
          </div>
        </div>
      </StaggerItem>

      {/* Daily Notification & Push Workout Reminder System */}
      <StaggerItem>
        <DailyReminderCard
          nextWorkout={nextWorkout}
          onStartWorkout={onStartWorkout}
          athletePosition={profile.position}
        />
      </StaggerItem>

      {/* Daily Pro Training Tip */}
      <StaggerItem>
        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-5 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/30 flex items-center justify-center text-[#FF7A00] shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#FF7A00] block mb-0.5">
              Daily Basketball IQ Focus
            </span>
            <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">“{dailyTip}”</p>
          </div>
        </div>
      </StaggerItem>

      {/* Quick Access Grid */}
      <StaggerItem>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('calendar')}
            className="bg-[#141417] hover:bg-[#1A1A1F] border border-white/[0.08] hover:border-[#FF7A00]/40 rounded-2xl p-4 text-left nr-btn-press group"
          >
            <Calendar className="w-5 h-5 text-[#FF7A00] mb-2" />
            <h4 className="text-xs font-bold text-white">Month Calendar</h4>
            <p className="text-[11px] text-gray-400 mt-0.5">28-day schedule</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('program')}
            className="bg-[#141417] hover:bg-[#1A1A1F] border border-white/[0.08] hover:border-[#FF7A00]/40 rounded-2xl p-4 text-left nr-btn-press group"
          >
            <CalendarRange className="w-5 h-5 text-amber-400 mb-2" />
            <h4 className="text-xs font-bold text-white">4-Week Program</h4>
            <p className="text-[11px] text-gray-400 mt-0.5">Phase drill lists</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('progress')}
            className="bg-[#141417] hover:bg-[#1A1A1F] border border-white/[0.08] hover:border-[#FF7A00]/40 rounded-2xl p-4 text-left nr-btn-press group"
          >
            <TrendingUp className="w-5 h-5 text-emerald-400 mb-2" />
            <h4 className="text-xs font-bold text-white">Skill Testing</h4>
            <p className="text-[11px] text-gray-400 mt-0.5">Benchmarks & RPE</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('workbook')}
            className="bg-[#141417] hover:bg-[#1A1A1F] border border-white/[0.08] hover:border-[#FF7A00]/40 rounded-2xl p-4 text-left nr-btn-press group"
          >
            <BookOpen className="w-5 h-5 text-[#FF7A00] mb-2" />
            <h4 className="text-xs font-bold text-white">Training Workbook</h4>
            <p className="text-[11px] text-gray-400 mt-0.5">Reviews & PDF print</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('profile')}
            className="bg-[#141417] hover:bg-[#1A1A1F] border border-white/[0.08] hover:border-[#FF7A00]/40 rounded-2xl p-4 text-left nr-btn-press group col-span-2 sm:col-span-1"
          >
            <Shield className="w-5 h-5 text-sky-400 mb-2" />
            <h4 className="text-xs font-bold text-white">Player Profile</h4>
            <p className="text-[11px] text-gray-400 mt-0.5">Setup & platform</p>
          </button>
        </div>
      </StaggerItem>
    </StaggerContainer>
  );
};
