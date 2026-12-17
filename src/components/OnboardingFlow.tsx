import React, { useState } from 'react';
import { 
  BasketballPosition, 
  ExperienceLevel, 
  PrimaryGoal, 
  TrainingEnvironment, 
  EquipmentItem, 
  UserProfile 
} from '../types/basketball';
import { 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Flame, 
  Clock, 
  MapPin, 
  ShieldAlert, 
  Sparkles,
  Dumbbell
} from 'lucide-react';
import { AnimatedProgressBar, TextReveal } from './ui/MotionPrimitives';
import { DashboardSkeleton } from './ui/Skeleton';

interface OnboardingFlowProps {
  onComplete: (profile: UserProfile) => void;
  initialProfile?: UserProfile | null;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  onComplete,
  initialProfile
}) => {
  const [step, setStep] = useState(1);
  const totalSteps = 5;

  // Form states with sensible defaults
  const [name, setName] = useState(initialProfile?.name || '');
  const [age, setAge] = useState<number>(initialProfile?.age || 18);
  const [position, setPosition] = useState<BasketballPosition>(initialProfile?.position || 'PG');
  const [heightCm, setHeightCm] = useState<number>(initialProfile?.heightCm || 185);
  const [weightKg, setWeightKg] = useState<string>(initialProfile?.weightKg ? String(initialProfile.weightKg) : '');
  const [experience, setExperience] = useState<ExperienceLevel>(initialProfile?.experience || 'intermediate');
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal>(initialProfile?.primaryGoal || 'shooting');
  const [secondaryGoals, setSecondaryGoals] = useState<string[]>(initialProfile?.secondaryGoals || ['ball_handling', 'athleticism']);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(initialProfile?.daysPerWeek || 4);
  const [sessionLength, setSessionLength] = useState<15 | 20 | 30 | 45 | 60>(initialProfile?.sessionLengthMinutes || 30);
  const [equipment, setEquipment] = useState<EquipmentItem[]>(
    initialProfile?.equipment || ['basketball', 'hoop']
  );
  const [environment, setEnvironment] = useState<TrainingEnvironment>(initialProfile?.environment || 'outdoor_court');
  const [limitations, setLimitations] = useState(initialProfile?.limitations || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const toggleSecondaryGoal = (goal: string) => {
    if (secondaryGoals.includes(goal)) {
      setSecondaryGoals(secondaryGoals.filter(g => g !== goal));
    } else {
      if (secondaryGoals.length < 3) {
        setSecondaryGoals([...secondaryGoals, goal]);
      }
    }
  };

  const toggleEquipment = (item: EquipmentItem) => {
    if (equipment.includes(item)) {
      setEquipment(equipment.filter(e => e !== item));
    } else {
      setEquipment([...equipment, item]);
    }
  };

  const validateStep = (): boolean => {
    setErrorMessage('');
    if (step === 1) {
      if (!name.trim()) {
        setErrorMessage('Please enter your first name or preferred nickname.');
        return false;
      }
      if (age < 10 || age > 75) {
        setErrorMessage('Please enter a realistic age between 10 and 75.');
        return false;
      }
    } else if (step === 2) {
      if (heightCm < 120 || heightCm > 240) {
        setErrorMessage('Please enter a valid height in centimeters (e.g., 185).');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      finishOnboarding();
    }
  };

  const handleBack = () => {
    setErrorMessage('');
    if (step > 1) setStep(step - 1);
  };

  const finishOnboarding = () => {
    setIsGenerating(true);

    const profile: UserProfile = {
      id: initialProfile?.id || `user_${Date.now()}`,
      name: name.trim(),
      age: Number(age),
      position,
      heightCm: Number(heightCm),
      weightKg: weightKg.trim() ? Number(weightKg) : null,
      experience,
      primaryGoal,
      secondaryGoals,
      daysPerWeek,
      sessionLengthMinutes: sessionLength,
      equipment,
      environment,
      isPaidUser: initialProfile?.isPaidUser || false,
      paidTier: initialProfile?.paidTier || 'free_preview',
      onboardingCompleted: true,
      createdAt: initialProfile?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Simulated high-fidelity algorithmic synthesis with realistic loading cadence
    setTimeout(() => {
      setIsGenerating(false);
      onComplete(profile);
    }, 1800);
  };

  if (isGenerating) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-[#141417] border border-[#FF7A00]/40 rounded-2xl p-6 text-center space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF7A00]">
            <Flame className="w-4 h-4" />
            <span>Synthesizing 4-Week Training Cycle</span>
          </div>
          <TextReveal>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              CALIBRATING YOUR 4-WEEK PROGRAM
            </h3>
          </TextReveal>
          <p className="text-xs sm:text-sm text-gray-400 max-w-md mx-auto">
            Matching {position} biomechanics, {sessionLength}-minute volume periods, and {environment.replace('_', ' ')} drill variations...
          </p>
          <div className="max-w-sm mx-auto pt-1">
            <AnimatedProgressBar percent={86} heightClass="h-1.5" />
          </div>
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      {/* Header & Step progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
          <span>Personalization Wizard</span>
          <span className="text-[#FF7A00] font-mono tabular-nums">Step {step} of {totalSteps}</span>
        </div>
        <AnimatedProgressBar percent={(step / totalSteps) * 100} heightClass="h-1.5" />
      </div>

      {errorMessage && (
        <div className="mb-6 p-3 rounded-xl bg-red-950/60 border border-red-700/60 text-red-300 text-xs flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* STEP 1: IDENTITY & POSITION */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight mb-1">
              LET'S DIAL IN YOUR IDENTITY
            </h2>
            <p className="text-sm text-gray-400">
              Your name and court position set the tone for your customized workout structure.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                First Name or Nickname
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jordan, Marcus, Maya"
                className="w-full bg-[#1C1C1C] border border-[#333333] focus:border-[#FF7A00] focus:outline-none rounded-xl px-4 py-3 text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Age
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                min={10}
                max={75}
                className="w-full bg-[#1C1C1C] border border-[#333333] focus:border-[#FF7A00] focus:outline-none rounded-xl px-4 py-3 text-white text-sm"
              />
              <span className="text-[11px] text-gray-500 mt-1 block">Used to calculate safe recovery volume.</span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
                Primary Basketball Position
              </label>
              <div className="grid grid-cols-5 gap-2">
                {(['PG', 'SG', 'SF', 'PF', 'C'] as BasketballPosition[]).map((pos) => {
                  const isSelected = position === pos;
                  return (
                    <button
                      type="button"
                      key={pos}
                      onClick={() => setPosition(pos)}
                      className={`py-3 rounded-xl border text-center transition-all ${
                        isSelected 
                          ? 'bg-[#FF7A00] border-[#FF7A00] text-black font-extrabold shadow-lg shadow-[#FF7A00]/25' 
                          : 'bg-[#1C1C1C] border-[#2E2E2E] text-gray-300 hover:border-gray-500 font-bold'
                      }`}
                    >
                      <div className="text-base">{pos}</div>
                      <div className="text-[9px] uppercase tracking-tighter opacity-80 mt-0.5">
                        {pos === 'PG' ? 'Point' : pos === 'SG' ? 'Shooting' : pos === 'SF' ? 'Small' : pos === 'PF' ? 'Power' : 'Center'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: PHYSICAL METRICS & EXPERIENCE */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight mb-1">
              BODY STATS & EXPERIENCE LEVEL
            </h2>
            <p className="text-sm text-gray-400">
              Ensures the program matches your biomechanical leverage and baseline skill level.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Height (cm)
              </label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                placeholder="185"
                className="w-full bg-[#1C1C1C] border border-[#333333] focus:border-[#FF7A00] focus:outline-none rounded-xl px-4 py-3 text-white text-sm"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300">
                  Weight (kg)
                </label>
                <span className="text-[10px] text-gray-500 uppercase">Optional</span>
              </div>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="Skip or e.g. 78"
                className="w-full bg-[#1C1C1C] border border-[#333333] focus:border-[#FF7A00] focus:outline-none rounded-xl px-4 py-3 text-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
              Current Basketball Experience
            </label>
            <div className="space-y-2.5">
              {[
                { 
                  id: 'beginner', 
                  title: 'Beginner / Developing', 
                  desc: 'Focusing on clean shooting form, basic two-handed coordination, and balance.' 
                },
                { 
                  id: 'intermediate', 
                  title: 'Intermediate / High School / Rec League', 
                  desc: 'Solid fundamentals, looking to add speed, rhythm separation, and game consistency.' 
                },
                { 
                  id: 'advanced', 
                  title: 'Advanced / College / Semi-Pro', 
                  desc: 'High-volume fatigue training, tactical reads, and micro-separation nuances.' 
                }
              ].map((lvl) => {
                const isSelected = experience === lvl.id;
                return (
                  <div
                    key={lvl.id}
                    onClick={() => setExperience(lvl.id as ExperienceLevel)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-[#1C1C1C] border-[#FF7A00] ring-1 ring-[#FF7A00]' 
                        : 'bg-[#181818] border-[#2A2A2A] hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-bold ${isSelected ? 'text-[#FF7A00]' : 'text-white'}`}>
                        {lvl.title}
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-[#FF7A00]" />}
                    </div>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                      {lvl.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: GOALS */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight mb-1">
              WHAT IS YOUR #1 PRIORITY?
            </h2>
            <p className="text-sm text-gray-400">
              We structure your core daily sessions around this specific basketball pillar.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
              Primary Focus Area
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { id: 'shooting', label: 'Shooting & Release Quickness' },
                { id: 'ball_handling', label: 'Ball Handling & Separation' },
                { id: 'finishing', label: 'Paint Finishing & Float Game' },
                { id: 'defense', label: 'Lockdown Lateral Defense' },
                { id: 'athleticism', label: 'Vertical & First-Step Burst' },
                { id: 'strength', label: 'Physicality & Contact Shielding' },
                { id: 'all_around', label: 'All-Around Complete Development' },
              ].map((g) => {
                const isSelected = primaryGoal === g.id;
                return (
                  <button
                    type="button"
                    key={g.id}
                    onClick={() => setPrimaryGoal(g.id as PrimaryGoal)}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      isSelected 
                        ? 'bg-[#FF7A00]/15 border-[#FF7A00] text-white font-bold' 
                        : 'bg-[#1C1C1C] border-[#2A2A2A] text-gray-300 hover:border-gray-600'
                    }`}
                  >
                    <span className="text-xs">{g.label}</span>
                    {isSelected && <span className="w-2 h-2 rounded-full bg-[#FF7A00]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300">
                Secondary Supporting Goals (Pick up to 3)
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'shooting', label: 'Shooting' },
                { id: 'ball_handling', label: 'Handles' },
                { id: 'footwork', label: 'Footwork' },
                { id: 'finishing', label: 'Finishing' },
                { id: 'defense', label: 'Defense' },
                { id: 'athleticism', label: 'Athleticism' },
                { id: 'conditioning', label: 'Conditioning' },
              ].map((item) => {
                const active = secondaryGoals.includes(item.id);
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => toggleSecondaryGoal(item.id)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      active
                        ? 'bg-[#FF7A00] text-black font-bold border-[#FF7A00]'
                        : 'bg-[#1C1C1C] text-gray-400 border-[#333333] hover:text-white'
                    }`}
                  >
                    {active ? `✓ ${item.label}` : `+ ${item.label}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: SCHEDULE & TIME COMMITMENT */}
      {step === 4 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight mb-1">
              TRAINING SCHEDULE & TIME
            </h2>
            <p className="text-sm text-gray-400">
              Tailoring workouts to your real availability. Consistency beats burnout.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
              Available Training Days Per Week
            </label>
            <div className="grid grid-cols-4 gap-2.5">
              {[3, 4, 5, 6].map((days) => {
                const isSelected = daysPerWeek === days;
                return (
                  <button
                    type="button"
                    key={days}
                    onClick={() => setDaysPerWeek(days)}
                    className={`py-3 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'bg-[#FF7A00] border-[#FF7A00] text-black font-extrabold shadow-lg shadow-[#FF7A00]/25'
                        : 'bg-[#1C1C1C] border-[#2A2A2A] text-gray-300 hover:border-gray-500 font-bold'
                    }`}
                  >
                    <div className="text-lg">{days}</div>
                    <div className="text-[10px] uppercase tracking-tighter opacity-80">Days/Wk</div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-gray-500 mt-2">
              {daysPerWeek === 3 && 'Ideal for in-season balance or heavy academic schedule.'}
              {daysPerWeek === 4 && 'The gold standard: 4 high-output sessions with 3 scheduled recovery days.'}
              {daysPerWeek === 5 && 'High-progression protocol for ambitious off-season athletes.'}
              {daysPerWeek === 6 && 'Pro-level volume: structured with low-impact recovery periods.'}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
              Available Session Length
            </label>
            <div className="grid grid-cols-5 gap-2">
              {([15, 20, 30, 45, 60] as const).map((mins) => {
                const isSelected = sessionLength === mins;
                return (
                  <button
                    type="button"
                    key={mins}
                    onClick={() => setSessionLength(mins)}
                    className={`py-2.5 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'bg-[#FF7A00] border-[#FF7A00] text-black font-extrabold'
                        : 'bg-[#1C1C1C] border-[#2A2A2A] text-gray-300 hover:border-gray-500'
                    }`}
                  >
                    <div className="text-sm font-bold">{mins}</div>
                    <div className="text-[9px] uppercase tracking-tighter opacity-80">Min</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: EQUIPMENT & ENVIRONMENT */}
      {step === 5 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight mb-1">
              COURT ENVIRONMENT & GEAR
            </h2>
            <p className="text-sm text-gray-400">
              Apartment-friendly modifications are automatically applied if you train at home.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
              Primary Training Environment
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'home', label: 'Home / Apartment', desc: 'No-noise & low-thud alternatives included' },
                { id: 'indoor_court', label: 'Indoor Hardwood Court', desc: 'Full court & rim access' },
                { id: 'outdoor_court', label: 'Outdoor Asphalt Court', desc: 'Weather & surface resilient' },
                { id: 'gym', label: 'Fitness Center / Weightroom', desc: 'Weights + basketball area' },
              ].map((env) => {
                const isSelected = environment === env.id;
                return (
                  <div
                    key={env.id}
                    onClick={() => setEnvironment(env.id as TrainingEnvironment)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#1C1C1C] border-[#FF7A00] ring-1 ring-[#FF7A00]'
                        : 'bg-[#181818] border-[#2A2A2A] hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isSelected ? 'text-[#FF7A00]' : 'text-white'}`}>
                        {env.label}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#FF7A00]" />}
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1">{env.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
              Equipment You Have Available
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'basketball', label: 'Basketball' },
                { id: 'hoop', label: 'Access to Hoop' },
                { id: 'dumbbells', label: 'Dumbbells / Weights' },
                { id: 'resistance_bands', label: 'Resistance Bands' },
                { id: 'pull_up_bar', label: 'Pull-up Bar' },
                { id: 'bodyweight_only', label: 'Bodyweight Only' },
              ].map((eq) => {
                const hasItem = equipment.includes(eq.id as EquipmentItem);
                return (
                  <button
                    type="button"
                    key={eq.id}
                    onClick={() => toggleEquipment(eq.id as EquipmentItem)}
                    className={`p-2.5 rounded-xl border text-xs font-medium text-left flex items-center justify-between transition-all ${
                      hasItem
                        ? 'bg-[#FF7A00]/15 border-[#FF7A00] text-white font-bold'
                        : 'bg-[#1C1C1C] border-[#2C2C2C] text-gray-400'
                    }`}
                  >
                    <span>{eq.label}</span>
                    {hasItem && <Check className="w-3 h-3 text-[#FF7A00]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300">
                Injuries or Exercises to Avoid
              </label>
              <span className="text-[10px] text-gray-500 uppercase">Optional</span>
            </div>
            <input
              type="text"
              value={limitations}
              onChange={(e) => setLimitations(e.target.value)}
              placeholder="e.g. Mild jumper's knee, sprained right ankle recovery"
              className="w-full bg-[#1C1C1C] border border-[#333333] focus:border-[#FF7A00] focus:outline-none rounded-xl px-4 py-2.5 text-white text-xs"
            />
            <span className="text-[10px] text-gray-500 mt-1 block">
              Low-impact and joint-protective variations will be prioritized.
            </span>
          </div>

          {/* Safety Disclaimer */}
          <div className="p-3 rounded-xl bg-[#161616] border border-[#2B2B2B] text-[11px] text-gray-400 leading-relaxed">
            <span className="font-bold text-gray-200 block mb-0.5">Physical Safety Note:</span>
            Never push through sharp or pinching joint pain. Always warm up thoroughly before high-velocity drills and maintain proper hydration.
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between mt-8 pt-4 border-t border-[#262626]">
        {step > 1 ? (
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[#202020] hover:bg-[#282828] text-gray-300 font-semibold text-xs transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>BACK</span>
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={handleNext}
          className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-extrabold text-sm tracking-wide transition-all shadow-lg shadow-[#FF7A00]/25 ml-auto"
        >
          <span>{step === totalSteps ? 'GENERATE 4-WEEK PROGRAM' : 'CONTINUE'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
