import React, { useState } from 'react';
import { 
  Droplets, 
  Activity, 
  Utensils, 
  Coffee, 
  CheckCircle2, 
  Play, 
  Sparkles, 
  Clock, 
  ChevronRight,
  ShieldCheck,
  Moon,
  HeartPulse
} from 'lucide-react';
import { DailyWorkout, UserProfile } from '../types/basketball';

interface RecoveryTipsCardProps {
  workout: DailyWorkout;
  profile: UserProfile;
  onStartMobilityFlow: (workout: DailyWorkout) => void;
  onCompleteRestDay?: (workout: DailyWorkout) => void;
}

export const RecoveryTipsCard: React.FC<RecoveryTipsCardProps> = ({
  workout,
  profile,
  onStartMobilityFlow,
  onCompleteRestDay
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'hydration' | 'mobility' | 'nutrition'>('all');
  const [restDayCompleted, setRestDayCompleted] = useState(workout.completed);
  const isCompleted = workout.completed || restDayCompleted;

  const hydrationTips = [
    {
      title: 'Target Fluid Intake',
      detail: `Aim for 3.5L to 4.5L of water today based on your ${profile.heightCm}cm frame to optimize fascial glide and cellular repair.`,
      action: 'Drink 500ml upon waking with a pinch of mineral salt before caffeine.'
    },
    {
      title: 'Electrolyte & Sodium Balance',
      detail: 'Pure water alone washes out intracellular minerals. Ensure your body has adequate sodium, potassium, and magnesium.',
      action: 'Add coconut water or an electrolyte packet to replenish lost sweat volume.'
    },
    {
      title: 'Tendon Rehydration Window',
      detail: 'Cartilage, patellar tendons, and meniscus tissues lack direct blood supply; they rely on fluid diffusion during rest to heal micro-tears.',
      action: 'Sip water consistently throughout the day rather than chugging all at once.'
    }
  ];

  const mobilityTips = [
    {
      title: 'Ankle Dorsiflexion & Calf Flush',
      detail: 'Repeated jump stops and defensive slides compress the Achilles tendon. Spend 3–5 minutes flushing ankle joint mobility.',
      action: 'Perform 10 slow wall ankle rocks per leg, keeping heels glued to the floor.'
    },
    {
      title: 'Couch Stretch for Tight Hip Flexors',
      detail: 'Sitting and intense basketball stance causes severe hip flexor shortness, pulling your pelvis into anterior tilt.',
      action: 'Hold a 90-second deep kneeling couch stretch per side with your back foot against a wall.'
    },
    {
      title: 'Thoracic Spine Openers & Box Breathing',
      detail: 'Upright basketball posture begins with thoracic mobility. Pair t-spine rotations with 5 minutes of 4-4-4-4 nasal box breathing.',
      action: 'Lie flat on your back with legs elevated against a wall for 5 minutes to assist venous blood return.'
    }
  ];

  const nutritionTips = [
    {
      title: 'Muscle Protein Synthesis (MPS)',
      detail: 'Even without heavy lifting today, your muscle fibers are repairing micro-damage from court acceleration and cutting.',
      action: `Aim for 1.6–2.0g of protein per kg of bodyweight, distributed evenly across 3–4 balanced meals.`
    },
    {
      title: 'Glycogen Reserve Replenishment',
      detail: 'Rest days are when your liver and muscle cells restock glycogen so you have full explosive energy for your next on-court session.',
      action: 'Fuel with complex carbohydrates: sweet potatoes, quinoa, rolled oats, and bananas.'
    },
    {
      title: 'Anti-Inflammatory & Micronutrient Boost',
      detail: 'Reduce systemic inflammation naturally without blunting training adaptations.',
      action: 'Incorporate tart cherry juice, berries, Omega-3 fatty acids, and 300–400mg of Magnesium Glycinate before bed.'
    }
  ];

  const handleLogRestDay = () => {
    setRestDayCompleted(true);
    if (onCompleteRestDay) {
      onCompleteRestDay(workout);
    }
  };

  return (
    <div className="bg-gradient-to-b from-[#141A24] via-[#12161E] to-[#111317] border-2 border-blue-500/50 rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5 relative z-10">
        <div>
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40 tracking-wider flex items-center space-x-1">
              <Coffee className="w-3 h-3" />
              <span>SCHEDULED RECOVERY & ADAPTATION DAY</span>
            </span>
            <span className="text-gray-500">•</span>
            <span className="text-xs text-gray-400 font-semibold">
              Week {workout.weekNumber}, Day {workout.dayNumber}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            ACTIVE RECOVERY & RESTORATION
          </h2>

          <p className="text-xs sm:text-sm text-gray-300 mt-1 max-w-xl leading-relaxed">
            Muscles and motor neurons do not grow during the workout; they adapt during deep recovery. Today's protocol prepares your joints, hydration levels, and nervous system for peak output in your next training session.
          </p>
        </div>

        <div className="flex items-center space-x-1.5 bg-[#0C1017] px-3.5 py-1.5 rounded-xl border border-blue-900/60 text-xs font-mono font-bold text-blue-300 shrink-0 self-start sm:self-auto">
          <Moon className="w-4 h-4 text-blue-400" />
          <span>RESTORATION</span>
        </div>
      </div>

      {/* Three Pillars Selector Tabs */}
      <div className="grid grid-cols-4 gap-2 mb-6 relative z-10">
        {[
          { id: 'all', label: 'All Protocols', icon: <HeartPulse className="w-3.5 h-3.5" /> },
          { id: 'hydration', label: 'Hydration', icon: <Droplets className="w-3.5 h-3.5 text-blue-400" /> },
          { id: 'mobility', label: 'Mobility', icon: <Activity className="w-3.5 h-3.5 text-emerald-400" /> },
          { id: 'nutrition', label: 'Nutrition', icon: <Utensils className="w-3.5 h-3.5 text-amber-400" /> },
        ].map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2.5 px-2 rounded-xl border text-center transition-all flex items-center justify-center space-x-1 text-xs font-bold ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/30 font-black'
                  : 'bg-[#0E121A] border-[#1D2533] text-gray-300 hover:text-white hover:border-gray-500'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.id === 'all' ? 'All' : tab.label.slice(0, 4)}</span>
            </button>
          );
        })}
      </div>

      {/* Pillars Content Cards */}
      <div className="space-y-4 mb-6 relative z-10">
        {/* HYDRATION SECTION */}
        {(activeTab === 'all' || activeTab === 'hydration') && (
          <div className="bg-[#0D1118] border border-blue-900/40 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-blue-950/60 border border-blue-600/40 flex items-center justify-center text-blue-400">
                <Droplets className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                1. Hydration & Cellular Fluid Balance
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {hydrationTips.map((tip, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#080B10] border border-[#161F2C] text-xs space-y-1">
                  <div className="font-bold text-blue-300">{tip.title}</div>
                  <p className="text-gray-400 leading-relaxed text-[11px]">{tip.detail}</p>
                  <div className="pt-1 text-[11px] text-gray-200 font-semibold border-t border-[#161F2C]/60 flex items-start space-x-1">
                    <span className="text-blue-400 font-bold">Action:</span>
                    <span>{tip.action}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MOBILITY SECTION */}
        {(activeTab === 'all' || activeTab === 'mobility') && (
          <div className="bg-[#0D1118] border border-emerald-900/40 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-950/60 border border-emerald-600/40 flex items-center justify-center text-emerald-400">
                <Activity className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                2. Joint Mobility & Connective Tissue Decompression
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {mobilityTips.map((tip, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#080B10] border border-[#161F2C] text-xs space-y-1">
                  <div className="font-bold text-emerald-300">{tip.title}</div>
                  <p className="text-gray-400 leading-relaxed text-[11px]">{tip.detail}</p>
                  <div className="pt-1 text-[11px] text-gray-200 font-semibold border-t border-[#161F2C]/60 flex items-start space-x-1">
                    <span className="text-emerald-400 font-bold">Action:</span>
                    <span>{tip.action}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NUTRITION SECTION */}
        {(activeTab === 'all' || activeTab === 'nutrition') && (
          <div className="bg-[#0D1118] border border-amber-900/40 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-amber-950/60 border border-amber-600/40 flex items-center justify-center text-amber-400">
                <Utensils className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                3. Nutrition, Glycogen & Tissue Synthesis
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {nutritionTips.map((tip, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#080B10] border border-[#161F2C] text-xs space-y-1">
                  <div className="font-bold text-amber-300">{tip.title}</div>
                  <p className="text-gray-400 leading-relaxed text-[11px]">{tip.detail}</p>
                  <div className="pt-1 text-[11px] text-gray-200 font-semibold border-t border-[#161F2C]/60 flex items-start space-x-1">
                    <span className="text-amber-400 font-bold">Action:</span>
                    <span>{tip.action}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons: Launch Light Mobility or Log Rest Day */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 relative z-10 pt-2 border-t border-[#1D2533]">
        <button
          onClick={() => onStartMobilityFlow(workout)}
          className="flex-1 py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs tracking-wider transition-all shadow-xl shadow-blue-600/25 flex items-center justify-center space-x-2"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>LAUNCH LIGHT 15-MIN MOBILITY FLOW</span>
        </button>

        <button
          onClick={handleLogRestDay}
          disabled={isCompleted}
          className={`py-3.5 px-5 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            isCompleted
              ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-300'
              : 'bg-[#141A24] hover:bg-[#1C2533] border-[#222E40] text-gray-200'
          }`}
        >
          <CheckCircle2 className={`w-4 h-4 ${isCompleted ? 'text-emerald-400' : 'text-gray-400'}`} />
          <span>{isCompleted ? 'REST DAY LOGGED & SAVED' : 'MARK REST DAY COMPLETE'}</span>
        </button>
      </div>
    </div>
  );
};
