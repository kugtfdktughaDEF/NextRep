import React, { useState } from 'react';
import { 
  Award, 
  Flame, 
  Activity, 
  BatteryCharging, 
  Star, 
  Save, 
  RotateCcw, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  HeartPulse, 
  Zap, 
  Droplets, 
  Bed, 
  Sparkles,
  Info
} from 'lucide-react';
import { DailyWorkout, WorkoutReflection } from '../types/basketball';

interface RpeCaptureScreenProps {
  workout: DailyWorkout;
  completedSetsMap: Record<string, number>;
  totalCompletedSets: number;
  totalPrescribedSets: number;
  onSubmit: (reflection: WorkoutReflection) => void;
  onBackToDrills: () => void;
}

interface RpeZoneInfo {
  label: string;
  shortDesc: string;
  breathing: string;
  zoneColor: string;
  borderColor: string;
  bgColor: string;
  textColor: string;
  fatigueZone: 'recovery' | 'moderate' | 'hard' | 'very_hard' | 'maximum';
  fatigueStatus: string;
  hoursToRecover: string;
  recoveryAdvice: string;
}

const RPE_DEFINITIONS: Record<number, RpeZoneInfo> = {
  1: {
    label: 'Very Light / Active Recovery',
    shortDesc: 'Effortless movement with minimal physical stress.',
    breathing: 'Normal, relaxed nasal breathing.',
    zoneColor: '#10b981',
    borderColor: 'border-emerald-500/40',
    bgColor: 'bg-emerald-950/30',
    textColor: 'text-emerald-400',
    fatigueZone: 'recovery',
    fatigueStatus: 'Minimal Fatigue (Full Readiness)',
    hoursToRecover: '12-18 hrs',
    recoveryAdvice: 'Light hydration. Ready for full intensity or skill volume tomorrow.'
  },
  2: {
    label: 'Light / Warm-up Rhythm',
    shortDesc: 'Gentle stationary form shooting and warm-up tempo.',
    breathing: 'Can speak full paragraphs easily.',
    zoneColor: '#10b981',
    borderColor: 'border-emerald-500/40',
    bgColor: 'bg-emerald-950/30',
    textColor: 'text-emerald-400',
    fatigueZone: 'recovery',
    fatigueStatus: 'Low Fatigue (Fully Primed)',
    hoursToRecover: '18-24 hrs',
    recoveryAdvice: 'Replenish 300-500ml water. Muscle glycogen barely depleted.'
  },
  3: {
    label: 'Moderate / Aerobic Base',
    shortDesc: 'Comfortable steady-state ball handling and footwork pacing.',
    breathing: 'Light sweating, continuous breathing.',
    zoneColor: '#06b6d4',
    borderColor: 'border-cyan-500/40',
    bgColor: 'bg-cyan-950/30',
    textColor: 'text-cyan-400',
    fatigueZone: 'moderate',
    fatigueStatus: 'Optimal Aerobic Stimulus',
    hoursToRecover: '20-24 hrs',
    recoveryAdvice: 'Light post-session stretch. Hydrate 500ml with minerals.'
  },
  4: {
    label: 'Somewhat Hard / Building Tempo',
    shortDesc: 'Crisp footwork and active court movement. Comfortable challenge.',
    breathing: 'Noticeable respiration, still conversational.',
    zoneColor: '#06b6d4',
    borderColor: 'border-cyan-500/40',
    bgColor: 'bg-cyan-950/30',
    textColor: 'text-cyan-400',
    fatigueZone: 'moderate',
    fatigueStatus: 'Moderate Adaptive Load',
    hoursToRecover: '24 hrs',
    recoveryAdvice: 'Standard meal with lean protein and healthy carbohydrates within 60 mins.'
  },
  5: {
    label: 'Hard / Game Pace Transition',
    shortDesc: 'Noticeable cardiovascular demand. Sharp game-like cuts.',
    breathing: 'Heavy breathing; conversation limited to short sentences.',
    zoneColor: '#eab308',
    borderColor: 'border-yellow-500/40',
    bgColor: 'bg-yellow-950/30',
    textColor: 'text-yellow-400',
    fatigueZone: 'hard',
    fatigueStatus: 'Substantial Training Stimulus',
    hoursToRecover: '24-30 hrs',
    recoveryAdvice: 'Rehydrate 600-750ml. 5-minute hip and ankle mobility to reduce stiffness.'
  },
  6: {
    label: 'Hard / Game Pace Execution',
    shortDesc: 'Defensive slides, hard closeouts, game-speed shooting reps.',
    breathing: 'Heavy, deep breathing. Lactic buildup begins in legs.',
    zoneColor: '#f59e0b',
    borderColor: 'border-amber-500/40',
    bgColor: 'bg-amber-950/30',
    textColor: 'text-amber-400',
    fatigueZone: 'hard',
    fatigueStatus: 'High Game-Specific Fatigue',
    hoursToRecover: '24-36 hrs',
    recoveryAdvice: 'Electrolyte intake + 25-30g protein. Foam roll calves and quadriceps.'
  },
  7: {
    label: 'Very Hard / Vigorous High-Intensity',
    shortDesc: 'Fast break speed, repeated deceleration and change of direction.',
    breathing: 'Difficult to talk; breathing through mouth continuously.',
    zoneColor: '#FF7A00',
    borderColor: 'border-[#FF7A00]/50',
    bgColor: 'bg-[#FF7A00]/15',
    textColor: 'text-[#FF7A00]',
    fatigueZone: 'very_hard',
    fatigueStatus: 'Elevated Neuromuscular Fatigue',
    hoursToRecover: '30-36 hrs',
    recoveryAdvice: 'Prioritize 8+ hours quality sleep. Rehydrate 750ml+ with sodium/potassium.'
  },
  8: {
    label: 'Very Hard / Maximum Game Intensity',
    shortDesc: 'Playoff intensity. Heavy leg burn and high central nervous demand.',
    breathing: 'Can only speak 1-2 words at a time.',
    zoneColor: '#FF7A00',
    borderColor: 'border-[#FF7A00]/60',
    bgColor: 'bg-[#FF7A00]/20',
    textColor: 'text-[#FF7A00]',
    fatigueZone: 'very_hard',
    fatigueStatus: 'Significant Glycogen & CNS Depletion',
    hoursToRecover: '36-40 hrs',
    recoveryAdvice: 'Cold shower or contrast plunge. Complete 10m lower body foam rolling. Eat balanced recovery meal.'
  },
  9: {
    label: 'Near Maximum / Redline Effort',
    shortDesc: 'Pushed past normal limits; technical form challenged by deep fatigue.',
    breathing: 'Gasping for breath, near anaerobic failure.',
    zoneColor: '#ef4444',
    borderColor: 'border-red-500/60',
    bgColor: 'bg-red-950/40',
    textColor: 'text-red-400',
    fatigueZone: 'maximum',
    fatigueStatus: 'Acute Exhaustion Warning',
    hoursToRecover: '36-48 hrs',
    recoveryAdvice: 'Schedule active recovery mobility tomorrow. 8.5-9 hrs sleep required for tissue repair.'
  },
  10: {
    label: 'Maximal Exertion / Absolute Exhaustion',
    shortDesc: 'Total physical depletion. 100% all-out effort with zero reserve remaining.',
    breathing: 'Complete exhaustion, cannot speak or continue.',
    zoneColor: '#dc2626',
    borderColor: 'border-red-600/70',
    bgColor: 'bg-red-950/60',
    textColor: 'text-red-400',
    fatigueZone: 'maximum',
    fatigueStatus: 'Peak Acute Fatigue (System Redlined)',
    hoursToRecover: '48+ hrs',
    recoveryAdvice: 'Mandatory recovery protocol. High protein/carb reload within 45 mins, extra magnesium, no high-intensity basketball tomorrow.'
  }
};

const COMMON_FATIGUE_AREAS = [
  'Shooting Arm / Wrist',
  'Calves & Achilles',
  'Knees & Patellar',
  'Groin & Hip Flexors',
  'Low Back & Core',
  'Lungs / Cardiovascular',
  'Full Body Exhaustion',
  'Fresh & Balanced'
];

export const RpeCaptureScreen: React.FC<RpeCaptureScreenProps> = ({
  workout,
  completedSetsMap,
  totalCompletedSets,
  totalPrescribedSets,
  onSubmit,
  onBackToDrills
}) => {
  const [rpe, setRpe] = useState<number>(workout.reflection?.rpe || 7);
  const [energyLevel, setEnergyLevel] = useState<number>(workout.reflection?.energyLevel || 4);
  const [formRating, setFormRating] = useState<number>(workout.reflection?.formRating || 4);
  const [selectedAreas, setSelectedAreas] = useState<string[]>(workout.reflection?.fatigueLocations || ['Calves & Achilles']);
  const [notes, setNotes] = useState<string>(workout.reflection?.notes || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const duration = workout.estimatedDurationMinutes || 45;
  const currentDef = RPE_DEFINITIONS[rpe] || RPE_DEFINITIONS[7];

  // Sports Science sRPE (Session Load Score) = RPE * Minutes
  const sessionLoadScore = Math.round(rpe * duration);

  const toggleFatigueArea = (area: string) => {
    if (area === 'Fresh & Balanced') {
      setSelectedAreas(['Fresh & Balanced']);
      return;
    }

    const filtered = selectedAreas.filter(a => a !== 'Fresh & Balanced');
    if (filtered.includes(area)) {
      setSelectedAreas(filtered.filter(a => a !== area));
    } else {
      setSelectedAreas([...filtered, area]);
    }
  };

  const handleSave = () => {
    setIsSubmitting(true);
    const reflection: WorkoutReflection = {
      rpe,
      energyLevel,
      formRating,
      notes: notes.trim(),
      recordedAt: new Date().toISOString(),
      fatigueZone: currentDef.fatigueZone,
      fatigueLocations: selectedAreas.length > 0 ? selectedAreas : undefined,
      sessionLoadScore,
      recoveryProtocol: currentDef.recoveryAdvice
    };

    onSubmit(reflection);
  };

  // Get qualitative training load badge
  const getLoadBadge = () => {
    if (sessionLoadScore < 180) {
      return { text: 'Low Training Load', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40' };
    }
    if (sessionLoadScore <= 320) {
      return { text: 'Optimal Adaptive Load', color: 'text-cyan-400 bg-cyan-950/40 border-cyan-800/40' };
    }
    if (sessionLoadScore <= 450) {
      return { text: 'Heavy Conditioning Load', color: 'text-amber-400 bg-amber-950/40 border-amber-800/40' };
    }
    return { text: 'Peak High-Strain Load', color: 'text-red-400 bg-red-950/40 border-red-800/40' };
  };

  const loadBadge = getLoadBadge();

  return (
    <div className="fixed inset-0 z-50 bg-[#111111] overflow-y-auto safe-area-pt safe-area-pb p-4 sm:p-6 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-[#181818] border border-[#2B2B2B] rounded-3xl p-5 sm:p-8 shadow-2xl relative my-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header / Celebration */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#FF7A00]/20 border border-[#FF7A00] flex items-center justify-center mx-auto mb-3 shadow-lg shadow-[#FF7A00]/25">
            <Award className="w-7 h-7 text-[#FF7A00]" />
          </div>
          <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/40 tracking-widest">
            SESSION COMPLETED • LOG EXERTION
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
            {workout.title}
          </h2>
          <div className="flex items-center justify-center space-x-3 text-xs text-gray-400 mt-1.5 font-mono">
            <span>Week {workout.weekNumber} • Day {workout.dayNumber}</span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-[#FF7A00]" />
              <span>{duration}m</span>
            </span>
            <span>•</span>
            <span className="text-emerald-400 font-bold">{totalCompletedSets}/{totalPrescribedSets} sets done</span>
          </div>
        </div>

        {/* Borg CR10 RPE Selector */}
        <div className="bg-[#121212] border border-[#262626] rounded-2xl p-4 sm:p-5 mb-5 shadow-inner">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <HeartPulse className="w-4 h-4 text-[#FF7A00]" />
              <label className="text-xs font-black uppercase tracking-wider text-white">
                Rate of Perceived Exertion (RPE Scale)
              </label>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="text-xs text-gray-400 font-bold">Selected:</span>
              <span className="text-base font-black px-2 py-0.5 rounded-lg bg-[#FF7A00] text-black">
                {rpe} / 10
              </span>
            </div>
          </div>

          <p className="text-[11px] text-gray-400 mb-3">
            Standard Borg CR10 athletic exertion scale. Rate how physically demanding this session felt overall.
          </p>

          {/* Interactive 1 to 10 Grid Buttons */}
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2 mb-3.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => {
              const isSelected = rpe === val;
              const def = RPE_DEFINITIONS[val];
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRpe(val)}
                  className={`py-3 sm:py-2.5 rounded-xl font-black text-sm transition-all flex flex-col items-center justify-center relative ${
                    isSelected
                      ? 'bg-[#FF7A00] text-black shadow-lg shadow-[#FF7A00]/30 scale-105 z-10 ring-2 ring-white/50'
                      : 'bg-[#1C1C1C] hover:bg-[#252525] border border-[#2E2E2E] text-gray-300 hover:text-white'
                  }`}
                >
                  <span className="text-base">{val}</span>
                  <span 
                    className="w-1.5 h-1.5 rounded-full mt-1" 
                    style={{ backgroundColor: isSelected ? '#000000' : def.zoneColor }}
                  />
                </button>
              );
            })}
          </div>

          {/* Dynamic Exertion Zone Card */}
          <div className={`p-3.5 rounded-xl border ${currentDef.borderColor} ${currentDef.bgColor} transition-all`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`text-xs font-black uppercase tracking-wider ${currentDef.textColor}`}>
                  RPE {rpe}: {currentDef.label}
                </span>
                <p className="text-xs text-gray-200 font-medium mt-0.5 leading-snug">
                  {currentDef.shortDesc}
                </p>
                <div className="mt-1.5 text-[11px] text-gray-300 flex items-center space-x-1.5">
                  <span className="font-bold text-gray-400">Breathing Cue:</span>
                  <span>"{currentDef.breathing}"</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Real-Time Fatigue Monitoring & Recovery Analysis Card */}
        <div className="bg-[#141414] border border-[#292929] rounded-2xl p-4 sm:p-5 mb-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#252525] pb-3">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <h4 className="text-xs font-black text-white uppercase tracking-wider">
                Acute Fatigue & Training Load Analysis
              </h4>
            </div>
            <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${loadBadge.color}`}>
              {loadBadge.text}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Metric 1: sRPE Load */}
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-3">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Session Load Score
              </span>
              <div className="flex items-baseline space-x-1.5 mt-0.5">
                <span className="text-xl font-black text-white font-mono">{sessionLoadScore}</span>
                <span className="text-[10px] text-gray-400 font-mono">sRPE units</span>
              </div>
              <span className="text-[10px] text-gray-400 block mt-1">
                {rpe} RPE × {duration} mins
              </span>
            </div>

            {/* Metric 2: Fatigue Status */}
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-3">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Fatigue Diagnosis
              </span>
              <div className="text-xs font-black text-white mt-1 leading-tight">
                {currentDef.fatigueStatus}
              </div>
              <span className="text-[10px] text-[#FF7A00] block mt-1">
                Zone: {currentDef.fatigueZone.toUpperCase()}
              </span>
            </div>

            {/* Metric 3: Recovery Window */}
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-3">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Estimated Recovery
              </span>
              <div className="flex items-baseline space-x-1 mt-0.5">
                <span className="text-xl font-black text-emerald-400 font-mono">
                  {currentDef.hoursToRecover}
                </span>
              </div>
              <span className="text-[10px] text-gray-400 block mt-1">
                Before next peak session
              </span>
            </div>
          </div>

          {/* Actionable Recovery Prescription */}
          <div className="p-3 rounded-xl bg-[#1C1F1D] border border-emerald-900/40 text-[11px] text-emerald-300/95 flex items-start space-x-2.5">
            <Bed className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-white font-bold mb-0.5">Recommended Post-Session Protocol:</strong>
              {currentDef.recoveryAdvice}
            </div>
          </div>
        </div>

        {/* Fatigue Body Locations (Multi-select) */}
        <div className="mb-5">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
            Where is muscle fatigue concentrated right now?
          </label>
          <div className="flex flex-wrap gap-2">
            {COMMON_FATIGUE_AREAS.map((area) => {
              const isSelected = selectedAreas.includes(area);
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => toggleFatigueArea(area)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    isSelected
                      ? 'bg-[#FF7A00]/20 border-[#FF7A00] text-[#FF7A00] shadow-sm'
                      : 'bg-[#181818] border-[#2C2C2C] text-gray-400 hover:text-white hover:border-[#3D3D3D]'
                  }`}
                >
                  {isSelected ? '✓ ' : ''}{area}
                </button>
              );
            })}
          </div>
        </div>

        {/* Technical Form Quality & Energy */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div className="bg-[#121212] border border-[#262626] rounded-xl p-3.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Technical Form & Execution Quality
            </label>
            <div className="flex items-center space-x-1 text-[#FF7A00]">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star className={`w-5 h-5 ${star <= formRating ? 'fill-[#FF7A00] text-[#FF7A00]' : 'text-gray-700'}`} />
                </button>
              ))}
              <span className="text-xs font-bold text-gray-400 ml-2">
                {formRating === 5 ? 'Crisp & Fluid' : formRating >= 3 ? 'Good Mechanics' : 'Fatigued Breakdown'}
              </span>
            </div>
          </div>

          <div className="bg-[#121212] border border-[#262626] rounded-xl p-3.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Readiness & Energy Level
            </label>
            <div className="flex items-center space-x-1.5 mt-1">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setEnergyLevel(level)}
                  className={`flex-1 py-1 rounded-lg text-xs font-bold border transition-all ${
                    energyLevel === level
                      ? 'bg-emerald-500 text-black border-emerald-400 shadow-sm'
                      : level <= energyLevel
                      ? 'bg-emerald-950/40 text-emerald-300 border-emerald-900/60'
                      : 'bg-[#1C1C1C] text-gray-600 border-[#2A2A2A]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-gray-500 mt-1">
              <span>Low</span>
              <span>Average</span>
              <span>Peak</span>
            </div>
          </div>
        </div>

        {/* Reflection Notes */}
        <div className="mb-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
            Workout Reflection & Court Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Felt sharp decelerating into pull-ups; slight calf fatigue during the 4th set of drop-steps."
            rows={2}
            className="w-full bg-[#121212] border border-[#2B2B2B] focus:border-[#FF7A00] focus:ring-1 focus:ring-[#FF7A00] rounded-xl p-3 text-xs text-white placeholder-gray-500 outline-none transition-all"
          />
        </div>

        {/* Bottom Actions */}
        <div className="flex space-x-3 pt-2 border-t border-[#262626]">
          <button
            type="button"
            onClick={onBackToDrills}
            className="flex-1 py-3.5 rounded-xl bg-[#222222] hover:bg-[#2b2b2b] text-gray-300 font-bold text-xs transition-colors flex items-center justify-center space-x-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RETURN TO DRILLS</span>
          </button>
          
          <button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting}
            className="flex-1 py-3.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-black text-xs tracking-wider transition-all shadow-xl shadow-[#FF7A00]/25 flex items-center justify-center space-x-2 active:scale-[0.99]"
          >
            <Save className="w-4 h-4" />
            <span>SAVE & LOG FATIGUE</span>
          </button>
        </div>
      </div>
    </div>
  );
};
