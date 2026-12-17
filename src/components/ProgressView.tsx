import React, { useMemo, useState } from 'react';
import {
  SkillTestRecord,
  TrainingProgram
} from '../types/basketball';
import {
  Plus,
  Award,
  Flame,
  CheckCircle,
  Activity,
  Star,
  HeartPulse,
  Bed,
  X
} from 'lucide-react';
import {
  AnimatedNumber,
  AnimatedProgressBar,
  AnimatedTabList,
  DataStateBoundary,
  TextReveal
} from './ui/MotionPrimitives';
import { ChartDataPoint, PerformanceChart } from './ui/PerformanceChart';
import { useToast } from '../context/ToastContext';

interface ProgressViewProps {
  program: TrainingProgram;
  skillTests: SkillTestRecord[];
  onAddSkillTest: (test: SkillTestRecord) => void;
  streak: number;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  program,
  skillTests,
  onAddSkillTest,
  streak
}) => {
  const { showToast } = useToast();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTestType, setSelectedTestType] =
    useState<SkillTestRecord['testType']>('free_throws_100');
  const [testScore, setTestScore] = useState<number>(75);
  const [testNotes, setTestNotes] = useState('');
  const [chartMode, setChartMode] = useState<'skills' | 'rpe'>('skills');
  const [chartSkillFilter, setChartSkillFilter] =
    useState<SkillTestRecord['testType']>('free_throws_100');

  const allDays = program.weeks.flatMap((w) => w.days);
  const totalPrescribedWorkouts = allDays.filter((d) => !d.isRestDay).length;
  const completedWorkouts = allDays.filter((d) => !d.isRestDay && d.completed);
  const completedCount = completedWorkouts.length;
  const consistencyRate =
    totalPrescribedWorkouts > 0
      ? Math.round((completedCount / totalPrescribedWorkouts) * 100)
      : 0;

  const testTypeDefinitions: Record<
    SkillTestRecord['testType'],
    { name: string; metric: string; defaultVal: number; maxVal: number; unit: string }
  > = {
    free_throws_100: {
      name: '100 Free Throws Test',
      metric: 'Makes out of 100 (%)',
      defaultVal: 75,
      maxVal: 100,
      unit: '%'
    },
    pound_dribble_30s: {
      name: '30-Sec Pound Dribble Speed',
      metric: 'Clean Reps',
      defaultVal: 55,
      maxVal: 120,
      unit: ''
    },
    lane_agility_sec: {
      name: 'Lane Agility Shuttle',
      metric: 'Time in Seconds',
      defaultVal: 11.8,
      maxVal: 25,
      unit: 's'
    },
    three_pointers_50: {
      name: '50 Three-Pointers Test',
      metric: 'Makes out of 50',
      defaultVal: 28,
      maxVal: 50,
      unit: ''
    },
    max_pushups: {
      name: 'Continuous Push-Ups',
      metric: 'Reps to Fatigue',
      defaultVal: 35,
      maxVal: 100,
      unit: ''
    },
    form_shooting_50: {
      name: 'Single-Hand Form Shooting 50',
      metric: 'Swishes out of 50',
      defaultVal: 40,
      maxVal: 50,
      unit: ''
    }
  };

  const handleSaveTest = (e: React.FormEvent) => {
    e.preventDefault();
    const def = testTypeDefinitions[selectedTestType];
    const newRecord: SkillTestRecord = {
      id: `test_${Date.now()}`,
      testType: selectedTestType,
      testName: def.name,
      metricLabel: def.metric,
      score: Number(testScore),
      date: new Date().toISOString(),
      notes: testNotes.trim() || undefined
    };

    onAddSkillTest(newRecord);
    setChartSkillFilter(selectedTestType);
    setChartMode('skills');
    setShowAddModal(false);
    setTestNotes('');

    showToast({
      variant: 'success',
      title: 'Skill Test Recorded',
      message: `${def.name}: ${newRecord.score}${def.unit}`
    });
  };

  const testsByType = useMemo(() => {
    return skillTests.reduce((acc, t) => {
      if (!acc[t.testType]) acc[t.testType] = [];
      acc[t.testType].push(t);
      return acc;
    }, {} as Record<string, SkillTestRecord[]>);
  }, [skillTests]);

  const activeChartData: ChartDataPoint[] = useMemo(() => {
    if (chartMode === 'rpe') {
      return completedWorkouts
        .filter((w) => w.reflection?.rpe)
        .slice(-8)
        .map((w) => ({
          id: w.id,
          label: `W${w.weekNumber}·D${w.dayNumber}`,
          value: w.reflection?.rpe || 0,
          maxValue: 10,
          secondaryLabel: `${w.reflection?.sessionLoadScore || Math.round((w.reflection?.rpe || 0) * w.estimatedDurationMinutes)} sRPE`
        }));
    }

    const records = [...(testsByType[chartSkillFilter] || [])].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const maxVal = testTypeDefinitions[chartSkillFilter]?.maxVal || 100;

    return records.slice(-8).map((rec) => ({
      id: rec.id,
      label: new Date(rec.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      value: rec.score,
      maxValue: maxVal
    }));
  }, [chartMode, chartSkillFilter, completedWorkouts, testsByType]);

  const rpeLoggedWorkouts = completedWorkouts.filter((w) => w.reflection?.rpe);
  const meanRpe =
    rpeLoggedWorkouts.length > 0
      ? Number(
          (
            rpeLoggedWorkouts.reduce((s, w) => s + (w.reflection?.rpe || 0), 0) /
            rpeLoggedWorkouts.length
          ).toFixed(1)
        )
      : 0;

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header */}
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7A00] mb-1">
              <Activity className="w-4 h-4" />
              <span>Performance Analytics</span>
            </div>
            <TextReveal>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Progress & Skill Assessments
              </h1>
            </TextReveal>
            <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-md">
              Every metric reflects your genuine logged tests and completed sessions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="self-start sm:self-auto flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs tracking-wide nr-btn-press shadow-lg shadow-[#FF7A00]/20"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Record Skill Test</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-4">
          <span className="text-xs font-medium text-gray-400 block mb-1">Workouts Done</span>
          <div className="text-2xl font-extrabold text-white font-mono tabular-nums">
            <AnimatedNumber value={completedCount} />{' '}
            <span className="text-xs text-gray-500 font-sans font-normal">
              / {totalPrescribedWorkouts}
            </span>
          </div>
        </div>

        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-4">
          <span className="text-xs font-medium text-gray-400 block mb-1">Consistency</span>
          <div className="text-2xl font-extrabold text-[#FF7A00] font-mono tabular-nums">
            <AnimatedNumber value={consistencyRate} suffix="%" />
          </div>
        </div>

        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-4">
          <span className="text-xs font-medium text-gray-400 block mb-1">Active Streak</span>
          <div className="text-2xl font-extrabold text-white font-mono tabular-nums flex items-center gap-1.5">
            <AnimatedNumber value={streak} />
            <Flame className="w-4 h-4 text-[#FF7A00]" />
          </div>
        </div>

        <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-4">
          <span className="text-xs font-medium text-gray-400 block mb-1">Skill Tests</span>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono tabular-nums">
            <AnimatedNumber value={skillTests.length} />
          </div>
        </div>
      </div>

      {/* Interactive Animated Chart Section */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <AnimatedTabList
            layoutId="progress-chart-tabs"
            activeTab={chartMode}
            onChange={setChartMode}
            tabs={[
              { id: 'skills', label: 'Skill Test Trend' },
              { id: 'rpe', label: 'Session RPE Trend' }
            ]}
          />

          {chartMode === 'skills' && (
            <select
              aria-label="Select skill test chart"
              value={chartSkillFilter}
              onChange={(e) => setChartSkillFilter(e.target.value as SkillTestRecord['testType'])}
              className="bg-[#141417] border border-white/[0.09] focus:border-[#FF7A00] focus:outline-none rounded-xl px-3 py-2 text-xs text-white"
            >
              {Object.entries(testTypeDefinitions).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <PerformanceChart
          title={
            chartMode === 'rpe'
              ? 'Workout RPE Exertion Trend'
              : testTypeDefinitions[chartSkillFilter].name
          }
          subtitle={
            chartMode === 'rpe'
              ? 'Borg CR10 exertion rating across recent logged workouts'
              : testTypeDefinitions[chartSkillFilter].metric
          }
          data={activeChartData}
          unit={chartMode === 'rpe' ? '' : testTypeDefinitions[chartSkillFilter].unit}
          accentColor={chartMode === 'rpe' ? '#38bdf8' : '#FF7A00'}
          emptyTitle={
            chartMode === 'rpe'
              ? 'No Workout RPE Entries Yet'
              : `No ${testTypeDefinitions[chartSkillFilter].name} Logged`
          }
          emptyDescription={
            chartMode === 'rpe'
              ? 'Complete a workout session and log your RPE fatigue rating to chart training strain.'
              : 'Record a baseline test above to start tracking progression for this drill.'
          }
        />
      </div>

      {/* Basketball Skill Tests Section */}
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-white tracking-tight">
              Basketball Benchmark Tests
            </h2>
            <p className="text-xs text-gray-400">
              Compare your Week 1 baseline against latest logged tests.
            </p>
          </div>
        </div>

        <DataStateBoundary
          status={skillTests.length === 0 ? 'empty' : 'ready'}
          emptyState={
            <div className="text-center py-8 border border-dashed border-white/10 rounded-2xl p-6">
              <Award className="w-9 h-9 text-gray-600 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-gray-200">No Skill Tests Recorded Yet</h4>
              <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto mb-4">
                Record 100 Free Throws or 30-Second Pound Dribble to establish your Week 1 baseline.
              </p>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 rounded-xl bg-[#1F1F25] hover:bg-[#2A2A32] border border-white/10 text-gray-200 font-semibold text-xs nr-btn-press"
              >
                Log First Baseline Test
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            {Object.entries(testsByType).map(([testType, records]) => {
              const sorted = [...records].sort(
                (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
              );
              const baseline = sorted[0];
              const latest = sorted[sorted.length - 1];
              const diff = Number((latest.score - baseline.score).toFixed(1));
              const def = testTypeDefinitions[testType as SkillTestRecord['testType']] || {
                name: testType,
                metric: 'Score',
                maxVal: 100
              };

              return (
                <div key={testType} className="p-4 rounded-xl bg-[#0F0F12] border border-white/[0.07]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white">{def.name}</h4>
                      <span className="text-xs text-gray-400">{def.metric}</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                      <div>
                        <span className="text-gray-500 text-[10px] block">Baseline</span>
                        <span className="font-bold text-gray-300">{baseline.score}</span>
                      </div>
                      <span className="text-gray-600">→</span>
                      <div>
                        <span className="text-gray-500 text-[10px] block">Latest</span>
                        <span className="font-bold text-[#FF7A00]">{latest.score}</span>
                      </div>
                      {sorted.length > 1 && (
                        <span
                          className={`text-[11px] font-bold ${
                            diff >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {diff >= 0 ? `+${diff}` : diff}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                    {sorted.map((rec) => (
                      <div key={rec.id} className="flex items-center gap-3 text-xs">
                        <span className="w-16 text-[11px] text-gray-500 shrink-0 tabular-nums">
                          {new Date(rec.date).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                        <div className="flex-1">
                          <AnimatedProgressBar
                            percent={Math.min(100, (rec.score / (def.maxVal || 100)) * 100)}
                            heightClass="h-1.5"
                          />
                        </div>
                        <span className="w-10 text-right font-mono font-bold text-gray-300 text-[11px] tabular-nums">
                          {rec.score}
                        </span>
                      </div>
                    ))}
                  </div>

                  {latest.notes && (
                    <div className="mt-2.5 text-xs text-gray-400 italic">
                      Note: “{latest.notes}”
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </DataStateBoundary>
      </div>

      {/* Workout History & Fatigue Monitor Log */}
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7A00]">
              <HeartPulse className="w-3.5 h-3.5" />
              <span>Fatigue & Workload Tracking</span>
            </div>
            <h2 className="text-lg font-extrabold text-white tracking-tight mt-0.5">
              Workout Completion & RPE Log
            </h2>
          </div>

          {completedWorkouts.length > 0 && (
            <span className="text-xs text-gray-400 font-mono tabular-nums">
              {completedWorkouts.length} completed session{completedWorkouts.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {completedWorkouts.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <div className="p-3.5 rounded-xl bg-[#0F0F12] border border-white/[0.07]">
              <span className="text-[11px] font-medium text-gray-400 block">Avg Session RPE</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-xl font-extrabold text-white font-mono tabular-nums">
                  {rpeLoggedWorkouts.length > 0 ? <AnimatedNumber value={meanRpe} decimals={1} /> : '--'}
                </span>
                <span className="text-[11px] text-gray-400 font-mono">/10</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0F0F12] border border-white/[0.07]">
              <span className="text-[11px] font-medium text-gray-400 block">Cumulative Load</span>
              <div className="flex items-baseline gap-1 mt-1">
                <AnimatedNumber
                  value={completedWorkouts.reduce((s, w) => {
                    const r = w.reflection?.rpe || 6;
                    const d = w.estimatedDurationMinutes || 45;
                    return s + (w.reflection?.sessionLoadScore || Math.round(r * d));
                  }, 0)}
                  className="text-xl font-extrabold text-sky-400 font-mono"
                />
                <span className="text-[11px] text-gray-400 font-mono">sRPE</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0F0F12] border border-white/[0.07]">
              <span className="text-[11px] font-medium text-gray-400 block">Latest Fatigue Zone</span>
              <div className="text-xs font-bold text-white mt-1.5 uppercase truncate">
                {completedWorkouts[0]?.reflection?.fatigueZone
                  ? completedWorkouts[0].reflection.fatigueZone.replace('_', ' ')
                  : (completedWorkouts[0]?.reflection?.rpe || 0) >= 7
                  ? 'High Strain'
                  : 'Moderate'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0F0F12] border border-white/[0.07]">
              <span className="text-[11px] font-medium text-gray-400 block">Total Minutes</span>
              <div className="flex items-baseline gap-1 mt-1">
                <AnimatedNumber
                  value={completedWorkouts.reduce(
                    (s, w) => s + (w.estimatedDurationMinutes || 45),
                    0
                  )}
                  className="text-xl font-extrabold text-white font-mono"
                />
                <span className="text-[11px] text-gray-400 font-mono">min</span>
              </div>
            </div>
          </div>
        )}

        {completedWorkouts.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-white/10 rounded-2xl text-gray-400 text-xs">
            Complete your first session on the Workout tab to view historical execution logs and RPE ratings.
          </div>
        ) : (
          <div className="space-y-3">
            {completedWorkouts.map((workout) => {
              const rpeVal = workout.reflection?.rpe;
              return (
                <div
                  key={workout.id}
                  className="p-4 rounded-xl bg-[#0F0F12] border border-white/[0.07] space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-white block">
                          Week {workout.weekNumber}, Day {workout.dayNumber} · {workout.title}
                        </span>
                        <span className="text-[11px] text-gray-400">
                          {workout.focusArea} · {workout.estimatedDurationMinutes} min
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pl-6 sm:pl-0 text-[11px] font-mono tabular-nums text-gray-400">
                      {rpeVal !== undefined && (
                        <span className="text-[#FF7A00] font-bold">RPE {rpeVal}/10</span>
                      )}
                      {workout.reflection?.sessionLoadScore && (
                        <span>{workout.reflection.sessionLoadScore} sRPE</span>
                      )}
                      {workout.completedAt && (
                        <span>
                          {new Date(workout.completedAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pl-6 text-xs text-gray-400">
                    {workout.reflection?.fatigueLocations &&
                      workout.reflection.fatigueLocations.length > 0 && (
                        <span>
                          Fatigue: {workout.reflection.fatigueLocations.join(' · ')}
                        </span>
                      )}

                    {workout.reflection?.formRating && (
                      <div className="flex items-center gap-0.5 text-[#FF7A00] ml-auto">
                        <span className="text-[11px] text-gray-500 mr-1">Form:</span>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= (workout.reflection?.formRating || 0)
                                ? 'fill-[#FF7A00] text-[#FF7A00]'
                                : 'text-gray-700'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {workout.reflection?.notes && (
                    <div className="p-2.5 rounded-lg bg-[#141417] border border-white/[0.06] text-xs text-gray-300 italic ml-6">
                      “{workout.reflection.notes}”
                    </div>
                  )}

                  {workout.reflection?.recoveryProtocol && (
                    <div className="flex items-center gap-2 text-[11px] text-emerald-400/90 pl-6">
                      <Bed className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        <strong>Recovery:</strong> {workout.reflection.recoveryProtocol}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ADD TEST MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141417] border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-lg nr-btn-press"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-extrabold text-white tracking-tight mb-1">
              Record Basketball Skill Test
            </h3>
            <p className="text-xs text-gray-400 mb-5">Input your actual makes, time, or reps.</p>

            <form onSubmit={handleSaveTest} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  Skill Test
                </label>
                <select
                  value={selectedTestType}
                  onChange={(e) => {
                    const t = e.target.value as SkillTestRecord['testType'];
                    setSelectedTestType(t);
                    setTestScore(testTypeDefinitions[t].defaultVal);
                  }}
                  className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white"
                >
                  {Object.entries(testTypeDefinitions).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.name} ({v.metric})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-gray-300">Recorded Score</label>
                  <span className="text-xs font-mono text-[#FF7A00]">
                    {testTypeDefinitions[selectedTestType].metric}
                  </span>
                </div>
                <input
                  type="number"
                  step="any"
                  value={testScore}
                  onChange={(e) => setTestScore(Number(e.target.value))}
                  className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-sm text-white font-mono tabular-nums"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  Performance Notes (Optional)
                </label>
                <textarea
                  value={testNotes}
                  onChange={(e) => setTestNotes(e.target.value)}
                  placeholder="e.g. Clean follow-through through shot 60."
                  rows={2}
                  className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#1F1F25] text-gray-300 font-semibold text-xs nr-btn-press"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs nr-btn-press"
                >
                  Save Result
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
