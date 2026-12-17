import React, { useEffect, useState } from 'react';
import {
  UserProfile,
  BasketballPosition,
  ExperienceLevel,
  PrimaryGoal,
  TrainingEnvironment,
  EquipmentItem
} from '../types/basketball';
import {
  User,
  Save,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Check,
  Smartphone,
  Download,
  Database,
  Lock
} from 'lucide-react';
import { getPositionAvatar } from '../utils/avatarUtils';
import { DatabaseRepository } from '../services/database/repository';
import {
  AnimatedCheckbox,
  SuccessCheckmark,
  TextReveal
} from './ui/MotionPrimitives';
import { useToast } from '../context/ToastContext';

interface ProfileSettingsViewProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile, regenerateProgram: boolean) => void;
  onResetAllData: () => void;
  onOpenPaywall: () => void;
  onOpenInstallModal: () => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  profile,
  onUpdateProfile,
  onResetAllData,
  onOpenPaywall,
  onOpenInstallModal
}) => {
  const { showToast } = useToast();
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age);
  const [position, setPosition] = useState<BasketballPosition>(profile.position);
  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [weightKg, setWeightKg] = useState(profile.weightKg ? String(profile.weightKg) : '');
  const [experience, setExperience] = useState<ExperienceLevel>(profile.experience);
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal>(profile.primaryGoal);
  const [daysPerWeek, setDaysPerWeek] = useState(profile.daysPerWeek);
  const [sessionLength, setSessionLength] = useState(profile.sessionLengthMinutes);
  const [environment, setEnvironment] = useState<TrainingEnvironment>(profile.environment);
  const [equipment, setEquipment] = useState<EquipmentItem[]>(profile.equipment);
  const [limitations, setLimitations] = useState(profile.limitations || '');

  const [regenerateChecked, setRegenerateChecked] = useState(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [supabaseStatus, setSupabaseStatus] = useState<{
    loading: boolean;
    clientConfigured: boolean;
    serverConfigured: boolean;
    connected: boolean;
    missingVariables: string[];
  }>({
    loading: true,
    clientConfigured: false,
    serverConfigured: false,
    connected: false,
    missingVariables: []
  });

  useEffect(() => {
    let cancelled = false;
    DatabaseRepository.checkConnectionStatus().then((status) => {
      if (!cancelled) {
        setSupabaseStatus({ loading: false, ...status });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleEquipment = (item: EquipmentItem) => {
    if (equipment.includes(item)) {
      setEquipment(equipment.filter((e) => e !== item));
    } else {
      setEquipment([...equipment, item]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...profile,
      name: name.trim(),
      age: Number(age),
      position,
      heightCm: Number(heightCm),
      weightKg: weightKg.trim() ? Number(weightKg) : null,
      experience,
      primaryGoal,
      daysPerWeek,
      sessionLengthMinutes: sessionLength,
      environment,
      equipment,
      limitations: limitations.trim() || undefined,
      updatedAt: new Date().toISOString()
    };

    onUpdateProfile(updated, regenerateChecked);
    setSavedNotice(true);
    showToast({
      variant: 'success',
      title: regenerateChecked ? 'Profile Saved & Program Regenerated' : 'Profile Saved',
      message: 'Your athlete profile preferences are updated.'
    });
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header */}
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-[#FF7A00]/70 shrink-0 bg-[#0F0F12]">
              <img
                src={getPositionAvatar(position)}
                alt={`${position} Avatar`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-0 right-0 bg-[#FF7A00] text-black text-[9px] font-black px-1.5 py-0.5 rounded-tl-md">
                {position}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7A00] mb-0.5">
                <User className="w-4 h-4" />
                <span>Player Customization</span>
              </div>
              <TextReveal>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {name || 'Athlete'}
                </h1>
              </TextReveal>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                {position} · <span className="capitalize">{experience}</span> · {heightCm} cm
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* License & Access Card */}
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                profile.paidTier === 'pro_24'
                  ? 'bg-[#FF7A00]/15 border-[#FF7A00]/40 text-[#FF7A00]'
                  : profile.isPaidUser
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                  : 'bg-amber-500/15 border-amber-500/35 text-amber-400'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <span>
                  {profile.paidTier === 'pro_24'
                    ? 'NEXTREP Pro Masterclass'
                    : profile.isPaidUser
                    ? 'NEXTREP Core License'
                    : 'NEXTREP Free Preview'}
                </span>
                <span className="text-gray-500" aria-hidden="true">·</span>
                <span className="text-xs font-medium text-gray-400">
                  {profile.isPaidUser ? 'Active Lifetime' : 'Preview Mode'}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {profile.paidTier === 'pro_24'
                  ? 'Full athlete suite (€24.99 tier: Shot Doctor & Film Study roadmap included)'
                  : profile.isPaidUser
                  ? 'Standard Core Program (€19.99 tier: 4-Week progression & timer)'
                  : 'Enter your access password to unlock workouts and pro diagnostics'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPaywall}
            className="px-4 py-2.5 rounded-xl bg-[#1F1F25] hover:bg-[#2A2A32] border border-white/10 text-gray-200 text-xs font-semibold nr-btn-press shrink-0"
          >
            {profile.isPaidUser ? 'Manage Access' : 'Unlock Lifetime Plan'}
          </button>
        </div>
      </div>

      {/* Supabase Cloud Foundation Readiness Card (Truthful Status) */}
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#0F0F12] border border-white/[0.08] flex items-center justify-center text-[#FF7A00] shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <span>Supabase Cloud Sync Foundation</span>
                <span className="text-gray-500" aria-hidden="true">·</span>
                <span
                  className={`text-xs font-semibold ${
                    supabaseStatus.connected
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                >
                  {supabaseStatus.loading
                    ? 'Checking...'
                    : supabaseStatus.connected
                    ? 'Connected'
                    : 'Not Connected (Local Mode Active)'}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {supabaseStatus.connected
                  ? 'PostgreSQL & Row Level Security active for your player records.'
                  : 'Schema, RLS policies, and typed repositories are staged. Add SUPABASE_URL and SUPABASE_ANON_KEY to connect.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400 shrink-0">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>RLS Schema Ready</span>
          </div>
        </div>
      </div>

      {/* Add to Home Screen (PWA Mode) Card */}
      <div className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/30 flex items-center justify-center text-[#FF7A00] shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Mobile App Installation · PWA</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Add NEXTREP to your phone home screen for one-tap court launch.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenInstallModal}
            className="px-4 py-2.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black text-xs font-bold flex items-center gap-1.5 justify-center nr-btn-press shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Add to Home Screen</span>
          </button>
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSave}
        className="bg-[#141417] border border-white/[0.08] rounded-2xl p-6 space-y-6"
      >
        <h2 className="text-lg font-extrabold text-white tracking-tight">Player Attributes</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Player Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Age</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white font-mono tabular-nums"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Position</label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value as BasketballPosition)}
              className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white"
            >
              <option value="PG">Point Guard (PG)</option>
              <option value="SG">Shooting Guard (SG)</option>
              <option value="SF">Small Forward (SF)</option>
              <option value="PF">Power Forward (PF)</option>
              <option value="C">Center (C)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Height (cm)</label>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white font-mono tabular-nums"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Primary Goal</label>
            <select
              value={primaryGoal}
              onChange={(e) => setPrimaryGoal(e.target.value as PrimaryGoal)}
              className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white"
            >
              <option value="shooting">Shooting & Release Quickness</option>
              <option value="ball_handling">Ball Handling & Separation</option>
              <option value="finishing">Paint Finishing & Float Game</option>
              <option value="defense">Lockdown Lateral Defense</option>
              <option value="athleticism">Vertical & First-Step Burst</option>
              <option value="strength">Physicality & Contact Shielding</option>
              <option value="all_around">All-Around Complete Development</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Training Days Per Week
            </label>
            <select
              value={daysPerWeek}
              onChange={(e) => setDaysPerWeek(Number(e.target.value))}
              className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white"
            >
              <option value={3}>3 Days / Week (Balanced)</option>
              <option value={4}>4 Days / Week (Recommended)</option>
              <option value={5}>5 Days / Week (High Progression)</option>
              <option value={6}>6 Days / Week (Pro Overload)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Session Length
            </label>
            <select
              value={sessionLength}
              onChange={(e) => setSessionLength(Number(e.target.value) as any)}
              className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white"
            >
              <option value={15}>15 Minutes (Express)</option>
              <option value={20}>20 Minutes (Quick Hit)</option>
              <option value={30}>30 Minutes (Standard)</option>
              <option value={45}>45 Minutes (Extended)</option>
              <option value={60}>60 Minutes (Pro Workout)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Training Environment
            </label>
            <select
              value={environment}
              onChange={(e) => setEnvironment(e.target.value as TrainingEnvironment)}
              className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white"
            >
              <option value="home">Home / Apartment (Silent options)</option>
              <option value="indoor_court">Indoor Hardwood Court</option>
              <option value="outdoor_court">Outdoor Court</option>
              <option value="gym">Fitness Gym</option>
            </select>
          </div>
        </div>

        {/* Equipment Checkboxes */}
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-2">
            Available Equipment
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'basketball', label: 'Basketball' },
              { id: 'hoop', label: 'Access to Hoop' },
              { id: 'dumbbells', label: 'Dumbbells / Weights' },
              { id: 'resistance_bands', label: 'Resistance Bands' },
              { id: 'pull_up_bar', label: 'Pull-up Bar' },
              { id: 'bodyweight_only', label: 'Bodyweight Only' }
            ].map((eq) => {
              const checked = equipment.includes(eq.id as EquipmentItem);
              return (
                <button
                  type="button"
                  key={eq.id}
                  onClick={() => toggleEquipment(eq.id as EquipmentItem)}
                  className={`p-2.5 rounded-xl border text-xs text-left flex items-center justify-between nr-btn-press ${
                    checked
                      ? 'bg-[#FF7A00]/15 border-[#FF7A00] text-white font-semibold'
                      : 'bg-[#0F0F12] border-white/10 text-gray-400'
                  }`}
                >
                  <span>{eq.label}</span>
                  {checked && <Check className="w-3.5 h-3.5 text-[#FF7A00]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Limitations */}
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">
            Physical Limitations / Exercises to Avoid
          </label>
          <input
            type="text"
            value={limitations}
            onChange={(e) => setLimitations(e.target.value)}
            placeholder="e.g. Avoid heavy landing or deep knees over toes"
            className="w-full bg-[#0F0F12] border border-white/10 focus:border-[#FF7A00] focus:outline-none rounded-xl p-3 text-xs text-white"
          />
        </div>

        {/* Animated Regenerate Checkbox */}
        <div className="p-4 rounded-xl bg-[#0F0F12] border border-white/[0.08]">
          <AnimatedCheckbox
            id="regenCheckbox"
            checked={regenerateChecked}
            onChange={setRegenerateChecked}
            label="Regenerate 4-Week Program"
            description="Rebuild all upcoming weekly workouts based on these updated equipment and goal parameters."
          />
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs tracking-wide nr-btn-press shadow-lg shadow-[#FF7A00]/20 flex items-center justify-center gap-2"
        >
          {savedNotice ? (
            <SuccessCheckmark size={17} className="text-black" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{savedNotice ? 'Profile Saved' : 'Save Profile Changes'}</span>
        </button>
      </form>

      {/* Danger Zone */}
      <div className="bg-[#141417] border border-red-500/25 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-red-400 mb-1 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>Reset Training Program</span>
        </h3>
        <p className="text-xs text-gray-400 mb-4">
          Reset all 4 weeks of workout logs, completion checkboxes, and journal reflections back to Day 1.
        </p>

        <button
          type="button"
          onClick={() => setShowResetConfirmModal(true)}
          className="px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/50 border border-red-800/50 text-red-300 font-semibold text-xs nr-btn-press flex items-center gap-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Program Data</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141417] border border-red-500/35 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center">
            <div className="w-11 h-11 rounded-xl bg-red-950/60 border border-red-700/60 flex items-center justify-center mx-auto mb-3 text-red-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h4 className="text-base font-extrabold text-white mb-1">Reset All Program Progress?</h4>
            <p className="text-xs text-gray-400 mb-6">
              This will erase your completed workout history, streak, and workbook logs. Your player profile remains saved.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirmModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#1F1F25] text-gray-300 font-semibold text-xs nr-btn-press"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirmModal(false);
                  onResetAllData();
                  showToast({
                    variant: 'info',
                    title: 'Program Reset',
                    message: 'Your 4-week cycle has been reset to Day 1.'
                  });
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs nr-btn-press"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
