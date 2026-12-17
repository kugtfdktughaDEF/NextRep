import React, { useState } from 'react';
import { WorkbookData, UserProfile } from '../types/basketball';
import {
  BookOpen,
  Printer,
  Save,
  Check,
  Target,
  Award,
  Sparkles,
  Star
} from 'lucide-react';
import {
  AnimatedTabList,
  SuccessCheckmark,
  TextReveal
} from './ui/MotionPrimitives';
import { useToast } from '../context/ToastContext';

interface WorkbookViewProps {
  workbook: WorkbookData;
  profile: UserProfile;
  onSaveWorkbook: (data: WorkbookData) => void;
}

export const WorkbookView: React.FC<WorkbookViewProps> = ({
  workbook,
  profile,
  onSaveWorkbook
}) => {
  const { showToast } = useToast();
  const [data, setData] = useState<WorkbookData>(workbook);
  const [activeSection, setActiveSection] = useState<'goals' | 'assessment' | 'weekly' | 'final'>(
    'goals'
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    onSaveWorkbook(data);
    setSavedNotice(true);
    showToast({
      variant: 'success',
      title: 'Workbook Saved',
      message: 'Your reflection journal entries have been saved.'
    });
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const updateStarting = (field: keyof WorkbookData['startingAssessment'], val: any) => {
    setData((prev) => ({
      ...prev,
      startingAssessment: {
        ...prev.startingAssessment,
        [field]: val
      }
    }));
  };

  const updateGoals = (field: keyof WorkbookData['personalGoals'], val: string) => {
    setData((prev) => ({
      ...prev,
      personalGoals: {
        ...prev.personalGoals,
        [field]: val
      }
    }));
  };

  const updateWeeklyReview = (weekIdx: number, field: string, val: any) => {
    setData((prev) => {
      const reviews = [...prev.weeklyReviews];
      if (!reviews[weekIdx]) {
        reviews[weekIdx] = {
          weekNumber: weekIdx + 1,
          biggestBreakthrough: '',
          mainObstacle: '',
          skillsFeltSharper: '',
          selfRating: 4
        };
      }
      reviews[weekIdx] = { ...reviews[weekIdx], [field]: val };
      return { ...prev, weeklyReviews: reviews };
    });
  };

  const updateFinal = (field: keyof WorkbookData['finalReview'], val: any) => {
    setData((prev) => ({
      ...prev,
      finalReview: {
        ...prev.finalReview,
        [field]: val
      }
    }));
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8 print:p-0 print:space-y-4">
      {/* Top Banner with Print / Save Actions */}
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6 print:border-none print:bg-white print:text-black">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7A00] mb-1 print:text-orange-600">
              <BookOpen className="w-4 h-4" />
              <span>Interactive Player Journal</span>
            </div>
            <TextReveal>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white print:text-black tracking-tight">
                4-Week Basketball Workbook
              </h1>
            </TextReveal>
            <p className="text-xs sm:text-sm text-gray-400 print:text-gray-700 mt-1 max-w-lg">
              Development journal for {profile.name} ({profile.position}). Document mental habits, baselines, and weekly breakthroughs.
            </p>
          </div>

          <div className="flex items-center gap-2.5 print:hidden">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1F1F25] hover:bg-[#2A2A32] border border-white/10 text-gray-200 font-semibold text-xs nr-btn-press"
              title="Print workbook or save as PDF"
            >
              <Printer className="w-4 h-4" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs nr-btn-press shadow-lg shadow-[#FF7A00]/20"
            >
              {savedNotice ? (
                <SuccessCheckmark size={16} className="text-black" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{savedNotice ? 'Saved' : 'Save Journal'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Animated Section Navigation Tabs (Hidden on print) */}
      <div className="print:hidden overflow-x-auto pb-1">
        <AnimatedTabList
          layoutId="workbook-section-tabs"
          activeTab={activeSection}
          onChange={setActiveSection}
          className="w-full grid grid-cols-4"
          tabs={[
            { id: 'goals', label: '01. Goals' },
            { id: 'assessment', label: '02. Baseline' },
            { id: 'weekly', label: '03. Weekly' },
            { id: 'final', label: '04. Graduation' }
          ]}
        />
      </div>

      {/* SECTION 1: PERSONAL GOALS & COMMITMENT */}
      <div
        className={`bg-[#141417] border border-white/[0.08] rounded-2xl p-6 print:bg-white print:border-black print:text-black ${
          activeSection !== 'goals' ? 'hidden print:block' : ''
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7A00] print:text-orange-600 mb-1.5">
          <Target className="w-4 h-4" />
          <span>Phase 1 · Goal Blueprint & Commitment</span>
        </div>
        <h2 className="text-xl font-extrabold text-white print:text-black tracking-tight mb-4">
          Player Commitment Pledge
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 print:text-black mb-1.5">
              Primary 30-Day Measurable Target
            </label>
            <textarea
              value={data.personalGoals.primary30DayGoal}
              onChange={(e) => updateGoals('primary30DayGoal', e.target.value)}
              placeholder="What single skill or metric must change by Day 28?"
              rows={2}
              className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white print:text-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 print:text-black mb-1.5">
              Season Gameplay Target
            </label>
            <textarea
              value={data.personalGoals.inSeasonTarget}
              onChange={(e) => updateGoals('inSeasonTarget', e.target.value)}
              placeholder="How will this transfer when playing 5v5 against live defense?"
              rows={2}
              className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white print:text-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 print:text-black mb-1.5">
              Non-Negotiable Daily Habit
            </label>
            <input
              type="text"
              value={data.personalGoals.nonNegotiableHabit}
              onChange={(e) => updateGoals('nonNegotiableHabit', e.target.value)}
              placeholder="e.g. 10 minutes of hip mobility before every session."
              className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white print:text-black"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: BASELINE ASSESSMENT */}
      <div
        className={`bg-[#141417] border border-white/[0.08] rounded-2xl p-6 print:bg-white print:border-black print:text-black ${
          activeSection !== 'assessment' ? 'hidden print:block' : ''
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7A00] print:text-orange-600 mb-1.5">
          <Award className="w-4 h-4" />
          <span>Phase 2 · Honest Starting Assessment</span>
        </div>
        <h2 className="text-xl font-extrabold text-white print:text-black tracking-tight mb-4">
          Self-Evaluation
        </h2>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 print:text-black mb-1.5">
                Current Strongest Assets
              </label>
              <textarea
                value={data.startingAssessment.strengths}
                onChange={(e) => updateStarting('strengths', e.target.value)}
                placeholder="What is already reliable under game speed?"
                rows={2}
                className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white print:text-black"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 print:text-black mb-1.5">
                Biggest Vulnerabilities
              </label>
              <textarea
                value={data.startingAssessment.weaknesses}
                onChange={(e) => updateStarting('weaknesses', e.target.value)}
                placeholder="Where do defenses exploit you?"
                rows={2}
                className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white print:text-black"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 print:text-black mb-1.5">
              Technical Focus Priorities
            </label>
            <textarea
              value={data.startingAssessment.targetPriorities}
              onChange={(e) => updateStarting('targetPriorities', e.target.value)}
              placeholder="Specific mechanics you are rebuilding during this block."
              rows={2}
              className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white print:text-black"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: WEEKLY REVIEWS */}
      <div className={`space-y-4 ${activeSection !== 'weekly' ? 'hidden print:block' : ''}`}>
        {[0, 1, 2, 3].map((weekIdx) => {
          const review = data.weeklyReviews[weekIdx] || {
            weekNumber: weekIdx + 1,
            biggestBreakthrough: '',
            mainObstacle: '',
            skillsFeltSharper: '',
            selfRating: 4
          };

          return (
            <div
              key={weekIdx}
              className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6 print:bg-white print:border-black print:text-black"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#FF7A00] print:text-orange-600">
                  Week {weekIdx + 1} End-of-Week Review
                </span>

                <div className="flex items-center gap-1">
                  <span className="text-xs text-gray-400 print:text-gray-600 font-medium mr-1">
                    Rating:
                  </span>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => updateWeeklyReview(weekIdx, 'selfRating', s)}
                      className="text-[#FF7A00] p-0.5 nr-btn-press"
                      aria-label={`Rate week ${weekIdx + 1} as ${s} stars`}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          s <= review.selfRating ? 'fill-current' : 'text-gray-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 print:text-black mb-1">
                    Biggest Breakthrough
                  </label>
                  <textarea
                    value={review.biggestBreakthrough}
                    onChange={(e) => updateWeeklyReview(weekIdx, 'biggestBreakthrough', e.target.value)}
                    placeholder="What felt crisp this week?"
                    rows={2}
                    className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-2.5 text-xs text-white print:text-black"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 print:text-black mb-1">
                    Main Challenge Faced
                  </label>
                  <textarea
                    value={review.mainObstacle}
                    onChange={(e) => updateWeeklyReview(weekIdx, 'mainObstacle', e.target.value)}
                    placeholder="Fatigue or time constraints?"
                    rows={2}
                    className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-2.5 text-xs text-white print:text-black"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 print:text-black mb-1">
                    Skills That Felt Sharper
                  </label>
                  <textarea
                    value={review.skillsFeltSharper}
                    onChange={(e) => updateWeeklyReview(weekIdx, 'skillsFeltSharper', e.target.value)}
                    placeholder="Handle, release, or footwork?"
                    rows={2}
                    className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-2.5 text-xs text-white print:text-black"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECTION 4: FINAL FOUR-WEEK GRADUATION REVIEW */}
      <div
        className={`bg-[#141417] border border-[#FF7A00]/40 rounded-2xl p-6 print:bg-white print:border-black print:text-black ${
          activeSection !== 'final' ? 'hidden print:block' : ''
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7A00] print:text-orange-600 mb-1.5">
          <Sparkles className="w-4 h-4" />
          <span>Phase 4 · Program Graduation</span>
        </div>
        <h2 className="text-xl font-extrabold text-white print:text-black tracking-tight mb-4">
          Final Four-Week Review
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 print:text-black mb-1.5">
              Top 3 Transformations from this 4-Week Block
            </label>
            <textarea
              value={data.finalReview?.top3Achievements || ''}
              onChange={(e) => updateFinal('top3Achievements', e.target.value)}
              placeholder="1. Catch-and-shoot release time dropped&#10;2. Lower shin-angle drives&#10;3. Improved free-throw consistency"
              rows={3}
              className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white print:text-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 print:text-black mb-1.5">
              5v5 Real Game Transfer Observation
            </label>
            <textarea
              value={data.finalReview?.gameplayTransferObservation || ''}
              onChange={(e) => updateFinal('gameplayTransferObservation', e.target.value)}
              placeholder="How did your composure under game pressure change?"
              rows={2}
              className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white print:text-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 print:text-black mb-1.5">
              Next Developmental Roadmap
            </label>
            <textarea
              value={data.finalReview?.nextPhaseRoadmap || ''}
              onChange={(e) => updateFinal('nextPhaseRoadmap', e.target.value)}
              placeholder="Where do we go next?"
              rows={2}
              className="w-full bg-[#0F0F12] print:bg-white border border-white/10 print:border-gray-400 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white print:text-black"
            />
          </div>
        </div>
      </div>

      {/* Save Action Footer */}
      <div className="flex justify-end print:hidden">
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs nr-btn-press shadow-lg shadow-[#FF7A00]/20"
        >
          {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{savedNotice ? 'Journal Saved' : 'Save All Workbook Entries'}</span>
        </button>
      </div>
    </div>
  );
};
