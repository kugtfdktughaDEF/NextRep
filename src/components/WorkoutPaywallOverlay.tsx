import React, { useState, useEffect } from 'react';
import {
  Lock,
  Check,
  CheckCircle2,
  Sparkles,
  Award,
  X,
  Mail,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle
} from 'lucide-react';
import { DailyWorkout, UserProfile } from '../types/basketball';
import { SuccessCheckmark } from './ui/MotionPrimitives';
import { SkeletonBlock } from './ui/Skeleton';

interface WorkoutPaywallOverlayProps {
  workout: DailyWorkout;
  profile: UserProfile;
  onUnlock: (tier: 'core_19' | 'pro_24', email: string) => void;
  onExit: () => void;
}

export const WorkoutPaywallOverlay: React.FC<WorkoutPaywallOverlayProps> = ({
  workout,
  profile,
  onUnlock,
  onExit
}) => {
  const [selectedTier, setSelectedTier] = useState<'core_19' | 'pro_24'>('pro_24');
  const [email, setEmail] = useState(profile.email || '');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);

  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [isPasscodeConfigured, setIsPasscodeConfigured] = useState(true);
  const [setupPasscode, setSetupPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showSetupPasscode, setShowSetupPasscode] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const checkStatus = async () => {
      setIsCheckingStatus(true);
      try {
        const res = await fetch('/api/access-status');
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setIsPasscodeConfigured(Boolean(data.configured));
          }
        }
      } catch {
        if (!cancelled) {
          setErrorMsg('Unable to reach access verification server.');
        }
      } finally {
        if (!cancelled) {
          setIsCheckingStatus(false);
        }
      }
    };

    checkStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNoticeMsg('');

    if (setupPasscode.trim().length < 4) {
      setErrorMsg('Access code must be at least 4 characters.');
      return;
    }
    if (setupPasscode !== confirmPasscode) {
      setErrorMsg('Access codes do not match.');
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch('/api/setup-passcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: setupPasscode })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Could not save access code.');
        if (res.status === 409) {
          setIsPasscodeConfigured(true);
        }
        return;
      }

      setIsPasscodeConfigured(true);
      setPasscode(setupPasscode);
      setSetupPasscode('');
      setConfirmPasscode('');
      setNoticeMsg('Access code saved. Click Unlock below to enter your workout.');
    } catch {
      setErrorMsg('Network error while saving access code.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNoticeMsg('');

    const trimmedEmail = email.trim();
    if (trimmedEmail && !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address or leave it blank.');
      return;
    }

    if (!passcode.trim()) {
      setErrorMsg('Please enter your access password to unlock.');
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch('/api/verify-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passcode,
          tier: selectedTier
        })
      });
      const data = await res.json();

      if (!res.ok || !data.authorized) {
        if (data.needsSetup) {
          setIsPasscodeConfigured(false);
        }
        setErrorMsg(data.error || 'Incorrect access password.');
        return;
      }

      setPasscode('');
      onUnlock(selectedTier, trimmedEmail);
    } catch {
      setErrorMsg('Failed to verify password with server.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto safe-area-pt safe-area-pb">
      <div className="bg-[#181818] border-2 border-[#FF7A00]/60 rounded-3xl max-w-2xl w-full p-5 sm:p-8 shadow-2xl relative my-8">
        <button
          type="button"
          onClick={onExit}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-xl bg-[#222222] border border-[#333333] transition-colors flex items-center space-x-1 text-xs font-bold"
        >
          <X className="w-4 h-4" />
          <span className="hidden sm:inline">Back</span>
        </button>

        {/* Top Badge & Title */}
        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-[#FF7A00]/20 border border-[#FF7A00] flex items-center justify-center mx-auto mb-3 text-[#FF7A00]">
            <Lock className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/40 tracking-widest">
            WEEK {workout.weekNumber} • DAY {workout.dayNumber} PREVIEW
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1.5">
            UNLOCK {workout.title.toUpperCase()}
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
            Enter your access code for lifetime access to your full 4-week {profile.position} training cycle, interactive timers, and drill breakdowns.
          </p>
        </div>

        {noticeMsg && (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs font-bold flex items-center space-x-2">
            <SuccessCheckmark size={16} className="text-emerald-400" />
            <span>{noticeMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-2xl bg-red-950/60 border border-red-700/60 text-red-300 text-xs font-bold flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tier Selection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
          {/* €19.99 CORE PLAN */}
          <div
            onClick={() => setSelectedTier('core_19')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
              selectedTier === 'core_19'
                ? 'bg-[#1D1D1D] border-[#FF7A00] ring-1 ring-[#FF7A00]'
                : 'bg-[#121212] border-[#292929] hover:border-gray-600'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider">
                CORE PLAN
              </span>
              {selectedTier === 'core_19' && <Check className="w-4 h-4 text-[#FF7A00]" />}
            </div>
            <div className="text-2xl font-black text-white font-mono">
              €19.99
            </div>
            <span className="text-[10px] text-gray-500 block mb-3">One-time access</span>

            <div className="space-y-1.5 text-[11px] text-gray-300">
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                <span>4-Week Custom Program</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                <span>Rest Timer & RPE Log</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                <span>Silent Home Modifications</span>
              </div>
            </div>
          </div>

          {/* €24.99 PRO MASTERCLASS */}
          <div
            onClick={() => setSelectedTier('pro_24')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all relative ${
              selectedTier === 'pro_24'
                ? 'bg-gradient-to-b from-[#23190f] to-[#171412] border-[#FF7A00] ring-1 ring-[#FF7A00] shadow-lg'
                : 'bg-[#121212] border-[#292929] hover:border-gray-600'
            }`}
          >
            <span className="absolute -top-2.5 right-3 bg-[#FF7A00] text-black text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
              POPULAR
            </span>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase text-[#FF7A00] tracking-wider flex items-center space-x-1">
                <Sparkles className="w-3 h-3" />
                <span>PRO MASTERCLASS</span>
              </span>
              {selectedTier === 'pro_24' && <Check className="w-4 h-4 text-[#FF7A00]" />}
            </div>
            <div className="text-2xl font-black text-[#FF7A00] font-mono">
              €24.99
            </div>
            <span className="text-[10px] text-gray-400 block mb-3">One-time access</span>

            <div className="space-y-1.5 text-[11px] text-gray-200">
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                <span>Everything in Core (€19.99)</span>
              </div>
              <div className="flex items-center space-x-1.5 text-purple-300 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>AI Shot Doctor Diagnostic</span>
              </div>
              <div className="flex items-center space-x-1.5 text-blue-300 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>Pro IQ Film Room Playbook</span>
              </div>
            </div>
          </div>
        </div>

        {isCheckingStatus ? (
          <div className="p-5 rounded-2xl bg-[#141417] border border-white/[0.08] space-y-3" aria-busy="true">
            <SkeletonBlock className="h-4 w-44 rounded-md" />
            <SkeletonBlock className="h-11 w-full rounded-xl" />
            <SkeletonBlock className="h-11 w-full rounded-xl" />
          </div>
        ) : !isPasscodeConfigured ? (
          <form onSubmit={handleSetupSubmit} className="p-4 rounded-2xl bg-[#121212] border border-[#FF7A00]/40 space-y-3">
            <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-[#FF7A00]">
              <KeyRound className="w-4 h-4" />
              <span>First-Run Access Code Setup</span>
            </div>
            <p className="text-[11px] text-gray-400">
              Set your access password once to lock workout unlocking.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showSetupPasscode ? 'text' : 'password'}
                  value={setupPasscode}
                  onChange={(e) => setSetupPasscode(e.target.value)}
                  placeholder="Create access code"
                  autoComplete="new-password"
                  className="w-full bg-[#0D0D0D] border border-[#2E2E2E] focus:border-[#FF7A00] focus:outline-none rounded-xl pl-10 pr-10 py-3 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowSetupPasscode((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  aria-label="Toggle setup passcode visibility"
                >
                  {showSetupPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showSetupPasscode ? 'text' : 'password'}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Confirm access code"
                  autoComplete="new-password"
                  className="w-full bg-[#0D0D0D] border border-[#2E2E2E] focus:border-[#FF7A00] focus:outline-none rounded-xl pl-10 pr-4 py-3 text-xs text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3.5 rounded-2xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-black text-xs tracking-wider transition-all shadow-lg shadow-[#FF7A00]/20 flex items-center justify-center space-x-2"
            >
              {isProcessing ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>SAVE ACCESS CODE</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            {/* Access Password field */}
            <div>
              <label htmlFor="workout-passcode-input" className="block text-[11px] font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Access Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="workout-passcode-input"
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter your access code"
                  autoComplete="current-password"
                  className="w-full bg-[#111111] border border-[#2E2E2E] focus:border-[#FF7A00] focus:outline-none rounded-xl pl-10 pr-10 py-3 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  aria-label="Toggle access code visibility"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Optional Receipt Email field */}
            <div>
              <label htmlFor="workout-email-input" className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Program Access Email (Optional)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="workout-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="athlete@example.com"
                  className="w-full bg-[#111111] border border-[#2E2E2E] focus:border-[#FF7A00] focus:outline-none rounded-xl pl-10 pr-4 py-3 text-xs text-white"
                />
              </div>
            </div>

            {/* Primary Unlock CTA */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3.5 rounded-2xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-black text-xs tracking-wider transition-all shadow-xl shadow-[#FF7A00]/25 flex items-center justify-center space-x-2"
            >
              {isProcessing ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Award className="w-4 h-4" />
                  <span>
                    UNLOCK LIFETIME ACCESS ({selectedTier === 'pro_24' ? '€24.99' : '€19.99'})
                  </span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center space-x-1.5 text-[10px] text-gray-500 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FF7A00]" />
              <span>Server-verified password protection</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
