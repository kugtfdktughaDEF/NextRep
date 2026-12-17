import React, { useState, useMemo } from 'react';
import { 
  TrainingProgram, 
  UserProfile, 
  DailyWorkout, 
  ProgramWeek 
} from '../types/basketball';
import { 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  Clock, 
  Coffee, 
  Flame, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Play, 
  Download, 
  Filter, 
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Dumbbell,
  Check,
  Star,
  Info
} from 'lucide-react';
import {
  AnimatedNumber,
  AnimatedProgressBar,
  AnimatedTabList,
  StaggerContainer,
  StaggerItem,
  TextReveal
} from './ui/MotionPrimitives';
import { useToast } from '../context/ToastContext';

interface CalendarViewProps {
  program: TrainingProgram | null;
  profile: UserProfile | null;
  streak: number;
  onStartWorkout: (workout: DailyWorkout) => void;
  onCompleteRestDay?: (workout: DailyWorkout) => void;
  onNavigateTab: (tab: any) => void;
}

type FilterMode = 'all' | 'completed' | 'upcoming' | 'workouts' | 'rest';
type ViewMode = 'grid' | 'list';

export const CalendarView: React.FC<CalendarViewProps> = ({
  program,
  profile,
  streak,
  onStartWorkout,
  onCompleteRestDay,
  onNavigateTab
}) => {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedWorkout, setSelectedWorkout] = useState<DailyWorkout | null>(null);
  const { showToast } = useToast();

  // Derive program start date
  const programStartDate = useMemo(() => {
    if (program?.generatedAt) {
      const d = new Date(program.generatedAt);
      if (!isNaN(d.getTime())) return d;
    }
    if (profile?.createdAt) {
      const d = new Date(profile.createdAt);
      if (!isNaN(d.getTime())) return d;
    }
    return new Date();
  }, [program?.generatedAt, profile?.createdAt]);

  // Flatten all 28 days with calculated dates and cycle indices
  const cycleDays = useMemo(() => {
    if (!program || !program.weeks) return [];

    const days: Array<{
      workout: DailyWorkout;
      weekNumber: number;
      dayNumber: number;
      cycleIndex: number; // 0 to 27
      date: Date;
      dateFormatted: string;
      weekdayShort: string;
      isToday: boolean;
      isPast: boolean;
      weekTheme: string;
    }> = [];

    const todayStr = new Date().toDateString();
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);

    let idx = 0;
    for (const week of program.weeks) {
      for (const day of week.days) {
        // Calculate date based on offset from start date
        const dayDate = new Date(programStartDate);
        dayDate.setDate(programStartDate.getDate() + idx);
        
        const isToday = dayDate.toDateString() === todayStr;
        const dayMidnight = new Date(dayDate);
        dayMidnight.setHours(0, 0, 0, 0);
        const isPast = dayMidnight.getTime() < todayMidnight.getTime();

        days.push({
          workout: day,
          weekNumber: week.weekNumber,
          dayNumber: day.dayNumber,
          cycleIndex: idx,
          date: dayDate,
          dateFormatted: dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          weekdayShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][(day.dayNumber - 1) % 7],
          isToday,
          isPast,
          weekTheme: week.theme
        });
        idx++;
      }
    }
    return days;
  }, [program, programStartDate]);

  // Overall statistics
  const stats = useMemo(() => {
    const totalDays = cycleDays.length;
    const completedDays = cycleDays.filter(d => d.workout.completed).length;
    const activeWorkouts = cycleDays.filter(d => !d.workout.isRestDay);
    const completedWorkouts = activeWorkouts.filter(d => d.workout.completed).length;
    const restDays = cycleDays.filter(d => d.workout.isRestDay);
    const completedRestDays = restDays.filter(d => d.workout.completed).length;
    const completionPct = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
    
    // Total minutes completed
    const totalMinutesLogged = cycleDays
      .filter(d => d.workout.completed)
      .reduce((sum, d) => sum + (d.workout.estimatedDurationMinutes || 0), 0);

    return {
      totalDays,
      completedDays,
      activeWorkoutsCount: activeWorkouts.length,
      completedWorkoutsCount: completedWorkouts,
      restDaysCount: restDays.length,
      completedRestDaysCount: completedRestDays,
      completionPct,
      totalMinutesLogged
    };
  }, [cycleDays]);

  // Find next upcoming workout
  const nextUpWorkout = useMemo(() => {
    return cycleDays.find(d => !d.workout.completed);
  }, [cycleDays]);

  // Filtered cycle days
  const filteredDays = useMemo(() => {
    switch (filterMode) {
      case 'completed':
        return cycleDays.filter(d => d.workout.completed);
      case 'upcoming':
        return cycleDays.filter(d => !d.workout.completed);
      case 'workouts':
        return cycleDays.filter(d => !d.workout.isRestDay);
      case 'rest':
        return cycleDays.filter(d => d.workout.isRestDay);
      case 'all':
      default:
        return cycleDays;
    }
  }, [cycleDays, filterMode]);

  // Month range label (e.g. October 2026 or October - November 2026)
  const monthRangeLabel = useMemo(() => {
    if (!cycleDays.length) return '4-Week Training Cycle';
    const firstDate = cycleDays[0].date;
    const lastDate = cycleDays[cycleDays.length - 1].date;

    const firstMonth = firstDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const lastMonth = lastDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    if (firstMonth === lastMonth) return firstMonth;
    return `${firstDate.toLocaleDateString('en-US', { month: 'short' })} - ${lastDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
  }, [cycleDays]);

  // ICS Calendar Exporter
  const handleExportICS = () => {
    if (!cycleDays.length) return;

    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//NEXTREP//Basketball Training Cycle//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:NEXTREP 4-Week Training Cycle'
    ];

    cycleDays.forEach(item => {
      const start = new Date(item.date);
      start.setHours(9, 0, 0, 0); // default 9:00 AM
      const end = new Date(start);
      end.setMinutes(start.getMinutes() + (item.workout.estimatedDurationMinutes || 30));

      const formatICSDate = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      };

      icsContent.push('BEGIN:VEVENT');
      icsContent.push(`UID:nextrep-${item.workout.id}@nextrep.app`);
      icsContent.push(`DTSTAMP:${formatICSDate(new Date())}`);
      icsContent.push(`DTSTART:${formatICSDate(start)}`);
      icsContent.push(`DTEND:${formatICSDate(end)}`);
      icsContent.push(`SUMMARY:NEXTREP: ${item.workout.title}`);
      icsContent.push(`DESCRIPTION:Week ${item.weekNumber} - ${item.weekTheme}\\nFocus: ${item.workout.focusArea}\\nDuration: ${item.workout.estimatedDurationMinutes} mins`);
      icsContent.push('STATUS:CONFIRMED');
      icsContent.push('END:VEVENT');
    });

    icsContent.push('END:VCALENDAR');

    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `NEXTREP_4Week_Training_Cycle.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast({
      variant: 'success',
      title: 'Calendar schedule exported',
      message: 'Downloaded NEXTREP_4Week_Training_Cycle.ics with all 28 sessions.'
    });
  };

  if (!program) {
    return (
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-8 text-center text-gray-400">
        <CalendarIcon className="w-11 h-11 mx-auto mb-3 text-gray-600" />
        <h2 className="text-xl font-bold text-white mb-2">No Training Program Found</h2>
        <p className="text-sm text-gray-400 mb-6">Complete onboarding to generate your personalized 4-week calendar.</p>
        <button
          type="button"
          onClick={() => onNavigateTab('dashboard')}
          className="px-6 py-2.5 rounded-xl bg-[#FF7A00] text-black font-bold hover:bg-[#ff8c1a] nr-btn-press"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  return (
    <StaggerContainer className="space-y-6 pb-24 lg:pb-10">
      {/* Top Header Card */}
      <StaggerItem>
        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6 sm:p-7 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center space-x-2 text-xs font-semibold text-[#FF7A00] mb-1.5">
                <CalendarIcon className="w-4 h-4" />
                <span>Month-at-a-Glance Training Schedule</span>
              </div>
              <TextReveal>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex flex-wrap items-center gap-3">
                  <span>{monthRangeLabel}</span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#0F0F12] border border-white/[0.08] text-gray-300">
                    4-Week Macrocycle
                  </span>
                </h1>
              </TextReveal>
              <p className="text-xs sm:text-sm text-gray-400 mt-1.5 max-w-xl">
                Track past completions, preview upcoming technical drills, and maintain continuous rhythm across your entire 28-day regimen.
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center space-x-2 self-start md:self-auto">
              <button
                type="button"
                onClick={handleExportICS}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#1B1B20] hover:bg-[#23232A] border border-white/[0.09] text-gray-200 text-xs font-semibold nr-btn-press"
                title="Export all 28 workouts to Google or Apple Calendar"
              >
                <Download className="w-3.5 h-3.5 text-[#FF7A00]" />
                <span className="hidden sm:inline">Export</span> <span>.ICS</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('program')}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#FF7A00]/15 hover:bg-[#FF7A00]/25 border border-[#FF7A00]/40 text-[#FF7A00] text-xs font-semibold nr-btn-press"
              >
                <span>Program Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Month Progress & Stats Bar */}
          <div className="mt-6 pt-5 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-[#0F0F12] border border-white/[0.07] rounded-xl p-3.5">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span>Completion Rate</span>
                <AnimatedNumber value={stats.completionPct} suffix="%" className="font-mono font-bold text-[#FF7A00]" />
              </div>
              <AnimatedProgressBar percent={stats.completionPct} heightClass="h-2" />
              <div className="text-[11px] text-gray-400 font-medium mt-2 tabular-nums">
                <span className="text-white font-bold">{stats.completedDays}</span> of {stats.totalDays} sessions logged
              </div>
            </div>

            <div className="bg-[#0F0F12] border border-white/[0.07] rounded-xl p-3.5">
              <div className="text-xs text-gray-400 mb-0.5">Active Workouts</div>
              <div className="text-lg font-extrabold text-white font-mono tabular-nums">
                <AnimatedNumber value={stats.completedWorkoutsCount} />{' '}
                <span className="text-xs font-sans font-semibold text-gray-500">/ {stats.activeWorkoutsCount} Done</span>
              </div>
              <div className="text-[11px] text-emerald-400 font-medium flex items-center space-x-1 mt-0.5 tabular-nums">
                <CheckCircle2 className="w-3 h-3" />
                <span>{stats.activeWorkoutsCount - stats.completedWorkoutsCount} remaining</span>
              </div>
            </div>

            <div className="bg-[#0F0F12] border border-white/[0.07] rounded-xl p-3.5">
              <div className="text-xs text-gray-400 mb-0.5">Rest & Recovery</div>
              <div className="text-lg font-extrabold text-sky-400 font-mono tabular-nums">
                <AnimatedNumber value={stats.completedRestDaysCount} />{' '}
                <span className="text-xs font-sans font-semibold text-gray-500">/ {stats.restDaysCount} Days</span>
              </div>
              <div className="text-[11px] text-sky-300/80 font-medium flex items-center space-x-1 mt-0.5">
                <Coffee className="w-3 h-3" />
                <span>Connective tissue reset</span>
              </div>
            </div>

            <div className="bg-[#0F0F12] border border-white/[0.07] rounded-xl p-3.5">
              <div className="text-xs text-gray-400 mb-0.5">Time on Court / Gym</div>
              <div className="text-lg font-extrabold text-amber-400 font-mono tabular-nums">
                <AnimatedNumber value={stats.totalMinutesLogged} />{' '}
                <span className="text-xs font-sans font-semibold text-gray-500">mins</span>
              </div>
              <div className="text-[11px] text-gray-400 font-medium flex items-center space-x-1 mt-0.5 tabular-nums">
                <Flame className="w-3 h-3 text-[#FF7A00]" />
                <span><AnimatedNumber value={streak} />-day active streak</span>
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>

      {/* Filter & View Controls */}
      <StaggerItem>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <AnimatedTabList<FilterMode>
              layoutId="calendar-filter-tabs"
              activeTab={filterMode}
              onChange={setFilterMode}
              tabs={[
                { id: 'all', label: 'All 28 Days' },
                { id: 'completed', label: 'Done', meta: `(${stats.completedDays})`, icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
                { id: 'upcoming', label: 'Upcoming', meta: `(${stats.totalDays - stats.completedDays})` },
                { id: 'workouts', label: 'Drills', icon: <Dumbbell className="w-3.5 h-3.5" /> },
                { id: 'rest', label: 'Rest', icon: <Coffee className="w-3.5 h-3.5" /> }
              ]}
            />
          </div>

          <AnimatedTabList<ViewMode>
            layoutId="calendar-view-tabs"
            activeTab={viewMode}
            onChange={setViewMode}
            className="self-end sm:self-auto"
            tabs={[
              { id: 'grid', label: 'Calendar Grid' },
              { id: 'list', label: 'Timeline List' }
            ]}
          />
        </div>
      </StaggerItem>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs text-gray-400 px-1">
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
          <span>Completed Session</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 rounded-full bg-[#FF7A00] ring-2 ring-[#FF7A00]/30 animate-pulse" />
          <span>Active / Next Up</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 rounded-full bg-sky-400" />
          <span>Rest & Recovery</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 rounded-full bg-gray-600" />
          <span>Scheduled Session</span>
        </div>
      </div>

      {/* 4-Week Month-at-a-Glance Visualization */}
      {viewMode === 'grid' ? (
        <div className="space-y-6">
          {/* Day of week headers */}
          <div className="hidden md:grid grid-cols-7 gap-2 text-center text-xs font-black uppercase tracking-wider text-gray-400 px-1">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, i) => (
              <div key={i} className="py-2 bg-[#171717] rounded-xl border border-[#242424]">
                {day}
              </div>
            ))}
          </div>

          {/* 4 Weeks Iteration */}
          {program.weeks.map((week: ProgramWeek) => {
            const weekDays = cycleDays.filter(d => d.weekNumber === week.weekNumber);
            const weekCompletedCount = weekDays.filter(d => d.workout.completed).length;
            const weekTotalWorkouts = weekDays.filter(d => !d.workout.isRestDay).length;

            return (
              <div key={week.weekNumber} className="space-y-2.5">
                {/* Week Row Header */}
                <div className="flex items-center justify-between px-2 pt-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#FF7A00] text-black uppercase tracking-wider">
                      Week {week.weekNumber}
                    </span>
                    <span className="text-sm font-bold text-white tracking-tight">
                      {week.theme}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400 font-semibold">
                    {weekCompletedCount}/{weekDays.length} Days Logged
                  </span>
                </div>

                {/* Week Grid (7 days) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                  {weekDays.map((item) => {
                    const isCompleted = item.workout.completed;
                    const isRest = item.workout.isRestDay;
                    const isNextUp = nextUpWorkout?.workout.id === item.workout.id;

                    // Match filter
                    const matchesFilter = 
                      filterMode === 'all' ||
                      (filterMode === 'completed' && isCompleted) ||
                      (filterMode === 'upcoming' && !isCompleted) ||
                      (filterMode === 'workouts' && !isRest) ||
                      (filterMode === 'rest' && isRest);

                    return (
                      <div
                        key={item.workout.id}
                        onClick={() => setSelectedWorkout(item.workout)}
                        className={`group relative rounded-2xl p-3 border transition-all cursor-pointer flex flex-col justify-between min-h-[135px] text-left ${
                          !matchesFilter ? 'opacity-35 grayscale hover:opacity-100 hover:grayscale-0' : ''
                        } ${
                          isCompleted
                            ? 'bg-gradient-to-b from-[#18231C] to-[#121815] border-emerald-600/50 shadow-md shadow-emerald-950/20 hover:border-emerald-500'
                            : isNextUp
                            ? 'bg-[#221A12] border-[#FF7A00] shadow-lg shadow-[#FF7A00]/15 ring-1 ring-[#FF7A00]'
                            : isRest
                            ? 'bg-[#141B22] border-sky-900/50 hover:border-sky-600'
                            : 'bg-[#1A1A1A] border-[#2B2B2B] hover:border-gray-500 hover:bg-[#202020]'
                        }`}
                      >
                        {/* Day Card Top Header */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-bold text-gray-400 flex items-center space-x-1">
                              <span className="md:hidden font-semibold text-[#FF7A00]">{item.weekdayShort}</span>
                              <span>{item.dateFormatted}</span>
                            </span>

                            {/* Status Icon */}
                            {isCompleted ? (
                              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </span>
                            ) : isNextUp ? (
                              <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-[#FF7A00] text-black animate-pulse">
                                Next
                              </span>
                            ) : isRest ? (
                              <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center">
                                <Coffee className="w-3 h-3" />
                              </span>
                            ) : (
                              <span className="text-[10px] text-gray-500 font-semibold">
                                D{item.dayNumber}
                              </span>
                            )}
                          </div>

                          {/* Title / Focus */}
                          <h4 className={`text-xs font-bold leading-snug line-clamp-2 ${
                            isCompleted ? 'text-emerald-100' : isRest ? 'text-sky-100' : 'text-white'
                          }`}>
                            {item.workout.title}
                          </h4>
                        </div>

                        {/* Card Bottom Meta */}
                        <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[10px]">
                          <div className="flex items-center space-x-1 text-gray-400">
                            <Clock className="w-3 h-3" />
                            <span>{item.workout.estimatedDurationMinutes}m</span>
                          </div>

                          {isCompleted ? (
                            <span className="text-emerald-400 font-bold uppercase tracking-wider text-[9px] flex items-center space-x-0.5">
                              <span>Done</span>
                              {item.workout.reflection?.rpe && (
                                <span className="text-gray-400 font-normal">({item.workout.reflection.rpe}/10)</span>
                              )}
                            </span>
                          ) : isRest ? (
                            <span className="text-sky-300 font-bold text-[9px]">
                              Recovery
                            </span>
                          ) : (
                            <span className="text-gray-400 font-medium text-[9px]">
                              {item.workout.exercises?.length || 0} drills
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Timeline List View */
        <div className="space-y-4">
          {filteredDays.map((item) => {
            const isCompleted = item.workout.completed;
            const isRest = item.workout.isRestDay;
            const isNextUp = nextUpWorkout?.workout.id === item.workout.id;

            return (
              <div
                key={item.workout.id}
                onClick={() => setSelectedWorkout(item.workout)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isCompleted
                    ? 'bg-[#162019] border-emerald-600/40 hover:border-emerald-500'
                    : isNextUp
                    ? 'bg-[#201811] border-[#FF7A00] ring-1 ring-[#FF7A00]'
                    : isRest
                    ? 'bg-[#131A21] border-sky-900/50 hover:border-sky-600'
                    : 'bg-[#1C1C1C] border-[#2B2B2B] hover:border-gray-500'
                }`}
              >
                <div className="flex items-start space-x-3.5">
                  <div className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center shrink-0 border ${
                    isCompleted
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : isRest
                      ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
                      : isNextUp
                      ? 'bg-[#FF7A00] text-black font-black border-[#FF7A00]'
                      : 'bg-[#262626] border-[#383838] text-gray-300'
                  }`}>
                    {isCompleted ? (
                      <Check className="w-5 h-5 stroke-[2.5]" />
                    ) : isRest ? (
                      <Coffee className="w-5 h-5" />
                    ) : (
                      <>
                        <span className="text-[10px] uppercase font-bold leading-none">{item.weekdayShort}</span>
                        <span className="text-sm font-black leading-tight">{item.date.getDate()}</span>
                      </>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-[#FF7A00]">
                        Week {item.weekNumber} • Day {item.dayNumber}
                      </span>
                      <span className="text-xs text-gray-400">• {item.dateFormatted}</span>
                      {isNextUp && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#FF7A00] text-black uppercase">
                          Next Up
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white mt-0.5">
                      {item.workout.title}
                    </h3>
                    <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">
                      {item.workout.focusArea}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end space-x-3 self-stretch sm:self-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                  <div className="text-right">
                    <div className="text-xs font-bold text-gray-300 flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span>{item.workout.estimatedDurationMinutes} mins</span>
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {isRest ? 'Active Recovery' : `${item.workout.exercises?.length || 0} technical drills`}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isCompleted ? (
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Completed</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 rounded-xl bg-[#262626] text-gray-300 border border-[#3A3A3A] text-xs font-bold group-hover:bg-[#303030]">
                        Details
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Day Workout Details Modal */}
      {selectedWorkout && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedWorkout(null)}
        >
          <div 
            className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center space-x-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider mb-1">
                  <span>Week {selectedWorkout.weekNumber} • Day {selectedWorkout.dayNumber}</span>
                  {selectedWorkout.completed && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center space-x-1">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>Completed</span>
                    </span>
                  )}
                  {selectedWorkout.isRestDay && (
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 flex items-center space-x-1">
                      <Coffee className="w-3 h-3" />
                      <span>Rest Day</span>
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {selectedWorkout.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#FF7A00] font-semibold mt-0.5">
                  {selectedWorkout.focusArea}
                </p>
              </div>

              <button
                onClick={() => setSelectedWorkout(null)}
                className="w-8 h-8 rounded-full bg-[#262626] hover:bg-[#333333] text-gray-400 hover:text-white flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Reflection details if completed */}
            {selectedWorkout.completed && selectedWorkout.reflection && (
              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-700/30 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                  <span className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Athlete Completion Log</span>
                  </span>
                  {selectedWorkout.completedAt && (
                    <span className="text-[11px] text-gray-400 font-normal">
                      {new Date(selectedWorkout.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
                  <div className="bg-[#141414] p-2 rounded-xl border border-emerald-900/30">
                    <div className="text-[10px] text-gray-400 uppercase font-bold">RPE Exertion</div>
                    <div className="text-sm font-black text-[#FF7A00]">{selectedWorkout.reflection.rpe} / 10</div>
                  </div>
                  <div className="bg-[#141414] p-2 rounded-xl border border-emerald-900/30">
                    <div className="text-[10px] text-gray-400 uppercase font-bold">Training Load</div>
                    <div className="text-sm font-black text-cyan-400 font-mono">
                      {selectedWorkout.reflection.sessionLoadScore || Math.round(selectedWorkout.reflection.rpe * selectedWorkout.estimatedDurationMinutes)} sRPE
                    </div>
                  </div>
                  <div className="bg-[#141414] p-2 rounded-xl border border-emerald-900/30">
                    <div className="text-[10px] text-gray-400 uppercase font-bold">Energy</div>
                    <div className="text-sm font-black text-emerald-400">{selectedWorkout.reflection.energyLevel} / 5</div>
                  </div>
                  <div className="bg-[#141414] p-2 rounded-xl border border-emerald-900/30">
                    <div className="text-[10px] text-gray-400 uppercase font-bold">Form Rating</div>
                    <div className="text-sm font-black text-emerald-400">{selectedWorkout.reflection.formRating} / 5</div>
                  </div>
                </div>

                {selectedWorkout.reflection.fatigueLocations && selectedWorkout.reflection.fatigueLocations.length > 0 && (
                  <div className="flex items-center space-x-1.5 flex-wrap gap-1 pt-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Fatigue Area:</span>
                    {selectedWorkout.reflection.fatigueLocations.map((loc, idx) => (
                      <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#141414] text-gray-300 border border-emerald-900/40">
                        {loc}
                      </span>
                    ))}
                  </div>
                )}

                {selectedWorkout.reflection.notes && (
                  <p className="text-xs text-gray-300 italic pt-1 border-t border-emerald-900/30">
                    "{selectedWorkout.reflection.notes}"
                  </p>
                )}

                {selectedWorkout.reflection.recoveryProtocol && (
                  <div className="text-[10px] text-emerald-300/90 pt-1 border-t border-emerald-900/30">
                    <span className="font-bold text-emerald-400">Recovery: </span>
                    {selectedWorkout.reflection.recoveryProtocol}
                  </div>
                )}
              </div>
            )}

            {/* Rationale */}
            <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#242424] text-xs text-gray-300 leading-relaxed">
              <span className="font-bold text-white block mb-0.5">Session Rationale:</span>
              {selectedWorkout.rationale}
            </div>

            {/* Drills / Exercises Breakdown */}
            {!selectedWorkout.isRestDay && selectedWorkout.exercises && selectedWorkout.exercises.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-gray-300">
                  <span className="uppercase tracking-wider">Scheduled Exercises ({selectedWorkout.exercises.length})</span>
                  <span className="text-gray-400">{selectedWorkout.estimatedDurationMinutes} minutes total</span>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {selectedWorkout.exercises.map((ex, index) => (
                    <div key={ex.id || index} className="p-3 rounded-xl bg-[#171717] border border-[#262626] flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-white flex items-center space-x-1.5">
                          <span className="text-[#FF7A00] font-mono">{index + 1}.</span>
                          <span>{ex.name}</span>
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">
                          Category: <span className="text-gray-300 capitalize">{ex.category.replace('_', ' ')}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-extrabold text-[#FF7A00]">
                          {ex.sets} × {ex.reps}
                        </span>
                        <div className="text-[10px] text-gray-500">
                          {ex.restSeconds}s rest
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rest Day Protocol Advice */}
            {selectedWorkout.isRestDay && (
              <div className="p-4 rounded-2xl bg-sky-950/20 border border-sky-800/30 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-sky-300">
                  <Coffee className="w-4 h-4 text-sky-400" />
                  <span>Scheduled Active Recovery Protocol</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Scheduled rest days allow joints, tendons, and nervous systems to adapt while keeping movement patterns fluid. Prioritize 3-4 liters of water, dynamic hip/ankle mobility, and glycogen restoration.
                </p>
              </div>
            )}

      {/* Action Footer */}
            <div className="pt-3 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedWorkout(null)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1F1F24] hover:bg-[#2A2A32] text-gray-300 text-xs font-semibold nr-btn-press"
              >
                Close
              </button>

              {selectedWorkout.isRestDay ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWorkout(null);
                    onNavigateTab('dashboard');
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-black text-xs font-bold nr-btn-press flex items-center justify-center space-x-1.5"
                >
                  <Coffee className="w-3.5 h-3.5" />
                  <span>View Recovery Tips</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const workoutToStart = selectedWorkout;
                    setSelectedWorkout(null);
                    onStartWorkout(workoutToStart);
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black text-xs font-bold nr-btn-press shadow-lg shadow-[#FF7A00]/20 flex items-center justify-center space-x-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-black" />
                  <span>{selectedWorkout.completed ? 'Redo Workout' : 'Start Workout Now'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </StaggerContainer>
  );
};
