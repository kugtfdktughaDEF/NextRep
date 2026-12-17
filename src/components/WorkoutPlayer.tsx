import React, { useState } from 'react';
import { 
  DailyWorkout, 
  Exercise, 
  WorkoutReflection,
  UserProfile 
} from '../types/basketball';
import { 
  Check, 
  ArrowLeft, 
  ArrowRight, 
  Clock, 
  Flame, 
  Award, 
  Building2, 
  Volume2, 
  X, 
  Save, 
  Star,
  ShieldCheck,
  ChevronRight,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { RestTimer } from './RestTimer';
import { WorkoutPaywallOverlay } from './WorkoutPaywallOverlay';
import { RpeCaptureScreen } from './RpeCaptureScreen';
import { StorageService } from '../services/storageService';
import { useToast } from '../context/ToastContext';
import { AnimatedNumber, AnimatedProgressBar, TextReveal } from './ui/MotionPrimitives';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';

interface WorkoutPlayerProps {
  workout: DailyWorkout;
  profile: UserProfile;
  isPaidUser: boolean;
  onFinishWorkout: (params: {
    workoutId: string;
    weekNumber: number;
    dayNumber: number;
    reflection: WorkoutReflection;
    completedSetsMap: Record<string, number>;
  }) => void;
  onClose: (completedSetsMap?: Record<string, number>) => void;
  onUnlock: (tier: 'core_19' | 'pro_24', email: string) => void;
}

export const WorkoutPlayer: React.FC<WorkoutPlayerProps> = ({
  workout,
  profile,
  isPaidUser,
  onFinishWorkout,
  onClose,
  onUnlock
}) => {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [completedSetsMap, setCompletedSetsMap] = useState<Record<string, number>>(
    workout.completedSetsMap || {}
  );
  const [showApartmentAlt, setShowApartmentAlt] = useState(false);
  const [isCompletedFlow, setIsCompletedFlow] = useState(false);

  // Post-workout reflection state
  const [rpe, setRpe] = useState<number>(7);
  const [energyLevel, setEnergyLevel] = useState<number>(4);
  const [formRating, setFormRating] = useState<number>(4);
  const [reflectionNotes, setReflectionNotes] = useState('');

  const exercises = workout.exercises;
  const currentEx: Exercise | undefined = exercises[currentExerciseIndex];

  // Completed sets for current exercise
  const currentCompletedSets = currentEx ? (completedSetsMap[currentEx.id] || 0) : 0;

  // Calculate total workout progress
  const totalSets = exercises.reduce((acc, ex) => acc + ex.sets, 0);
  const totalCompletedSets = Object.values(completedSetsMap).reduce((a, b) => a + b, 0);
  const progressPct = totalSets > 0 ? Math.min(100, Math.round((totalCompletedSets / totalSets) * 100)) : 0;

  const handleToggleSet = (setIdx: number) => {
    if (!currentEx) return;
    const currentCount = completedSetsMap[currentEx.id] || 0;
    let newCount = currentCount;

    if (setIdx === currentCount) {
      newCount = currentCount + 1;
    } else if (setIdx < currentCount) {
      newCount = setIdx;
    }

    setCompletedSetsMap(prev => ({
      ...prev,
      [currentEx.id]: newCount
    }));
  };

  const handleNextExercise = () => {
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setShowApartmentAlt(false);
    } else {
      triggerCompletion();
    }
  };

  const handlePrevExercise = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(currentExerciseIndex - 1);
      setShowApartmentAlt(false);
    }
  };

  const triggerCompletion = () => {
    setIsCompletedFlow(true);
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF7A00', '#ffffff', '#22c55e']
      });
    } catch {
      // ignore in tests
    }
  };

  const handleFinalSubmit = () => {
    const reflection: WorkoutReflection = {
      rpe,
      energyLevel,
      formRating,
      notes: reflectionNotes.trim(),
      recordedAt: new Date().toISOString()
    };

    onFinishWorkout({
      workoutId: workout.id,
      weekNumber: workout.weekNumber,
      dayNumber: workout.dayNumber,
      reflection,
      completedSetsMap
    });
  };

  const { showToast } = useToast();

  const handleExitAndSave = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      StorageService.saveWorkoutProgress({
        workoutId: workout.id,
        weekNumber: workout.weekNumber,
        dayNumber: workout.dayNumber,
        completedSetsMap
      });
      showToast({
        variant: 'success',
        title: 'Workout progress saved',
        message: `${totalCompletedSets} of ${totalSets} sets logged.`
      });
    } catch (err) {
      console.error('Failed to save workout progress:', err);
      showToast({
        variant: 'error',
        title: 'Could not save progress',
        message: 'Local storage write failed.'
      });
    }
    onClose(completedSetsMap);
  };

  if (isCompletedFlow) {
    return (
      <RpeCaptureScreen
        workout={workout}
        completedSetsMap={completedSetsMap}
        totalCompletedSets={totalCompletedSets}
        totalPrescribedSets={totalSets}
        onSubmit={(reflection) => {
          onFinishWorkout({
            workoutId: workout.id,
            weekNumber: workout.weekNumber,
            dayNumber: workout.dayNumber,
            reflection,
            completedSetsMap
          });
        }}
        onBackToDrills={() => setIsCompletedFlow(false)}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-40 bg-[#0C0C0E] overflow-y-auto safe-area-pb">
      {!isPaidUser && (
        <WorkoutPaywallOverlay
          workout={workout}
          profile={profile}
          onUnlock={onUnlock}
          onExit={onClose}
        />
      )}

      <div className={!isPaidUser ? 'filter blur-[7px] pointer-events-none select-none opacity-40 transition-all duration-300' : ''}>
        {/* Top action header */}
        <div className="sticky top-0 z-30 bg-[#121215]/95 backdrop-blur-md border-b border-white/[0.08] px-4 safe-area-pt pb-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleExitAndSave}
            className="flex items-center space-x-1.5 text-xs text-white hover:text-[#FF7A00] px-3 py-2 rounded-xl bg-[#1B1B20] hover:bg-[#23232A] border border-white/[0.09] nr-btn-press"
            title="Save your completed sets and return to dashboard"
          >
            <X className="w-4 h-4 text-[#FF7A00]" />
            <span className="font-semibold">Exit & Save</span>
          </button>

          <div className="text-center min-w-0">
            <div className="text-[10px] font-bold text-[#FF7A00] uppercase tracking-wider">
              Week {workout.weekNumber} · Day {workout.dayNumber}
            </div>
            <div className="text-xs font-bold text-white truncate max-w-[180px] sm:max-w-xs">
              {workout.title}
            </div>
          </div>

          <div className="flex items-center space-x-1 text-xs font-mono font-bold text-gray-300 tabular-nums shrink-0">
            <Clock className="w-3.5 h-3.5 text-[#FF7A00]" />
            <span>{workout.estimatedDurationMinutes}m</span>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="max-w-2xl mx-auto mt-2.5">
          <div className="flex justify-between text-[11px] text-gray-400 mb-1.5 font-mono tabular-nums">
            <span>Progress: {totalCompletedSets}/{totalSets} sets</span>
            <AnimatedNumber value={progressPct} suffix="%" className="font-bold text-[#FF7A00]" />
          </div>
          <AnimatedProgressBar percent={progressPct} heightClass="h-1.5" />
        </div>
      </div>

      {/* Main workout body */}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {currentEx && (
          <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-5 sm:p-6 relative">
            {/* Header of Exercise */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#FF7A00]/15 text-[#FF7A00] border border-[#FF7A00]/30 tracking-wider">
                    Drill {currentExerciseIndex + 1} of {exercises.length}
                  </span>
                  <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">
                    {currentEx.category}
                  </span>
                </div>
                <TextReveal>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                    {showApartmentAlt && currentEx.apartmentAlternative 
                      ? currentEx.apartmentAlternative.name 
                      : currentEx.name}
                  </h3>
                </TextReveal>
              </div>

              {/* Apartment Alternative Toggle */}
              {currentEx.apartmentAlternative && (
                <button
                  type="button"
                  onClick={() => setShowApartmentAlt(!showApartmentAlt)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    showApartmentAlt
                      ? 'bg-blue-900/40 border-blue-500 text-blue-300'
                      : 'bg-[#222222] border-[#333333] text-gray-300 hover:border-gray-500'
                  }`}
                  title="Toggle silent/apartment-friendly modification"
                >
                  <Building2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>
                    {showApartmentAlt ? 'Apartment Mode Active' : 'Apartment Mode'}
                  </span>
                </button>
              )}
            </div>

            {/* Target Attributes Pills */}
            <div className="flex flex-wrap gap-1.5 mb-5">
              {currentEx.targetAttributes.map((attr, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#262626] text-gray-300 border border-[#333333]"
                >
                  {attr}
                </span>
              ))}
            </div>

            {/* Prescription (Sets, Reps, Rest) */}
            <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-[#141414] border border-[#262626] mb-5 text-center">
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Sets</span>
                <span className="text-lg font-black text-white">{currentEx.sets}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Target Reps</span>
                <span className="text-sm font-extrabold text-[#FF7A00]">{currentEx.reps}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Rest Target</span>
                <span className="text-sm font-extrabold text-gray-300">{currentEx.restSeconds}s</span>
              </div>
            </div>

            {/* Sets Checklist */}
            <div className="mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 block mb-2.5">
                Completed Sets Checklist
              </span>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {Array.from({ length: currentEx.sets }).map((_, idx) => {
                  const isDone = idx < currentCompletedSets;
                  return (
                    <motion.button
                      key={idx}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleToggleSet(idx)}
                      className={`h-12 rounded-xl border flex flex-col items-center justify-center transition-colors ${
                        isDone
                          ? 'bg-[#FF7A00] border-[#FF7A00] text-black font-extrabold shadow-md shadow-[#FF7A00]/20'
                          : 'bg-[#0F0F12] border-white/[0.09] text-gray-400 hover:border-white/25 font-semibold'
                      }`}
                    >
                      <span className="text-[10px] uppercase tracking-tighter">Set {idx + 1}</span>
                      {isDone ? (
                        <motion.span
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.16 }}
                        >
                          <Check className="w-4 h-4 stroke-[3]" />
                        </motion.span>
                      ) : (
                        <span className="text-xs">Tap</span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Instructions */}
            <div className="space-y-4 mb-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Technical Execution Instructions
                </h4>
                <div className="space-y-2">
                  {(showApartmentAlt && currentEx.apartmentAlternative 
                    ? currentEx.apartmentAlternative.instructions 
                    : currentEx.instructions
                  ).map((instruction, idx) => (
                    <div key={idx} className="flex items-start space-x-2.5 text-xs text-gray-300 leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-[#262626] text-gray-400 flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{instruction}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Coaching Cues */}
              {currentEx.coachingCues && currentEx.coachingCues.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#2B2B2B]">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A00] mb-1.5 flex items-center space-x-1">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Coach Cues for Maximum Transfer</span>
                  </h5>
                  <ul className="list-disc list-inside space-y-1 text-xs text-gray-300">
                    {currentEx.coachingCues.map((cue, idx) => (
                      <li key={idx} className="leading-snug">{cue}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Safety Disclaimers */}
              {currentEx.safetyNote && (
                <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-800/40 text-[11px] text-amber-300/90 flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{currentEx.safetyNote}</span>
                </div>
              )}
            </div>

            {/* Embedded Rest Timer */}
            <div className="mt-6 pt-5 border-t border-[#292929]">
              <RestTimer initialSeconds={currentEx.restSeconds || 45} />
            </div>
          </div>
        )}

        {/* Drill navigation footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handlePrevExercise}
              disabled={currentExerciseIndex === 0}
              className={`flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-3 rounded-xl border text-xs font-semibold nr-btn-press ${
                currentExerciseIndex === 0
                  ? 'opacity-40 cursor-not-allowed bg-[#141417] border-white/[0.05] text-gray-600'
                  : 'bg-[#1B1B20] border-white/[0.09] text-gray-200 hover:bg-[#23232A]'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>PREV DRILL</span>
            </button>

            <button
              type="button"
              onClick={handleExitAndSave}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-3.5 py-3 rounded-xl bg-[#1B1B20] hover:bg-[#23232A] border border-white/[0.09] text-gray-300 hover:text-white text-xs font-semibold nr-btn-press"
              title="Save current progress and return to dashboard"
            >
              <Save className="w-3.5 h-3.5 text-[#FF7A00]" />
              <span>Save & Exit</span>
            </button>

            <button
              type="button"
              onClick={triggerCompletion}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-3.5 py-3 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-700/50 text-emerald-300 hover:text-white text-xs font-semibold nr-btn-press"
              title="Finish workout and record your RPE exertion & fatigue"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Finish & Rate RPE</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleNextExercise}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs tracking-wider nr-btn-press shadow-lg shadow-[#FF7A00]/20"
          >
            <span>
              {currentExerciseIndex === exercises.length - 1 ? 'FINISH & LOG RPE' : 'NEXT DRILL'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      </div>
    </div>
  );
};
