import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Sparkles,
  Award,
  ShieldCheck,
  Check,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { SuccessCheckmark } from './ui/MotionPrimitives';
import { SkeletonBlock } from './ui/Skeleton';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPaid: boolean;
  currentTier?: 'free_preview' | 'core_19' | 'pro_24';
  onSimulatePurchase: (tier: 'core_19' | 'pro_24') => void;
  onRevokePurchase: () => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  isOpen,
  onClose,
  isPaid,
  currentTier,
  onSimulatePurchase,
  onRevokePurchase
}) => {
  const [selectedTier, setSelectedTier] = useState<'core_19' | 'pro_24'>(
    currentTier === 'core_19' ? 'core_19' : 'pro_24'
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Server passcode configuration & verification state
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [isPasscodeConfigured, setIsPasscodeConfigured] = useState(true);
  const [passcodeSource, setPasscodeSource] = useState<'env' | 'claimed' | 'none'>('none');

  // Unlock form state
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [, setAccessToken] = useState<string | null>(null);

  // First-run setup form state
  const [setupPasscode, setSetupPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showSetupPasscode, setShowSetupPasscode] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setCheckoutNotice('');
    setPasscode('');

    let cancelled = false;
    const checkStatus = async () => {
      setIsCheckingStatus(true);
      try {
        const res = await fetch('/api/access-status');
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setIsPasscodeConfigured(Boolean(data.configured));
            setPasscodeSource(data.source || 'none');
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
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSetupPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setCheckoutNotice('');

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
        setErrorMsg(data.error || 'Could not configure access code.');
        if (res.status === 409) {
          setIsPasscodeConfigured(true);
        }
        return;
      }

      setIsPasscodeConfigured(true);
      setPasscodeSource('claimed');
      setPasscode(setupPasscode);
      setSetupPasscode('');
      setConfirmPasscode('');
      setCheckoutNotice('Access code saved on server. Click Unlock below to activate your tier.');
    } catch {
      setErrorMsg('Network error while saving access code.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVerifyAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setCheckoutNotice('');

    if (!passcode.trim()) {
      setErrorMsg('Enter your access password to unlock.');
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
        setErrorMsg(data.error || 'Invalid access password.');
        return;
      }

      // Store signed token in component memory only (never localStorage)
      setAccessToken(data.token || null);
      onSimulatePurchase(selectedTier);
      setCheckoutNotice(
        selectedTier === 'pro_24'
          ? 'PRO MASTERCLASS (€24.99) unlocked!'
          : 'NEXTREP CORE (€19.99) unlocked!'
      );
      setPasscode('');

      setTimeout(() => {
        setCheckoutNotice('');
        onClose();
      }, 850);
    } catch {
      setErrorMsg('Failed to verify password with server.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto safe-area-pt safe-area-pb">
      <div className="bg-[#1C1C1C] border border-[#2E2E2E] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white p-1 rounded-lg transition-colors"
          aria-label="Close payment modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#FF7A00]/15 border border-[#FF7A00]/40 text-[#FF7A00] text-[10px] font-black uppercase tracking-widest mb-2">
            <Award className="w-3.5 h-3.5" />
            <span>ONE-TIME LIFETIME ACCESS • PASSWORD PROTECTED</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            UNLOCK YOUR 4-WEEK PROGRAM
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-md mx-auto">
            Select your training tier and enter your access code to unlock your personalized workouts, workbook, and skill tools.
          </p>
        </div>

        {checkoutNotice && (
          <div className="mb-5 p-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs font-bold flex items-center justify-center space-x-2">
            <SuccessCheckmark size={16} className="text-emerald-400" />
            <span>{checkoutNotice}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-2xl bg-red-950/60 border border-red-700/60 text-red-300 text-xs font-bold flex items-center justify-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tier Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* CORE €19.99 */}
          <div
            onClick={() => setSelectedTier('core_19')}
            className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
              selectedTier === 'core_19'
                ? 'bg-[#171717] border-[#FF7A00] ring-1 ring-[#FF7A00]'
                : 'bg-[#141414] border-[#2A2A2A] hover:border-gray-600'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                  ESSENTIAL BLOCK
                </span>
                {selectedTier === 'core_19' && (
                  <Check className="w-4 h-4 text-[#FF7A00]" />
                )}
              </div>
              <h3 className="text-lg font-black text-white">NEXTREP CORE</h3>
              <div className="flex items-baseline space-x-1.5 my-2">
                <span className="text-3xl font-black text-white font-mono">€19.99</span>
                <span className="text-[11px] text-gray-500">one-time</span>
              </div>

              <div className="space-y-2 text-xs text-gray-300 mt-3">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                  <span>Full 4-Week Custom Program</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                  <span>Interactive Workout Player & Rest Timer</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                  <span>RPE Fatigue Tracking & Skill Tests</span>
                </div>
              </div>
            </div>
          </div>

          {/* PRO MASTERCLASS €24.99 */}
          <div
            onClick={() => setSelectedTier('pro_24')}
            className={`p-5 rounded-2xl border-2 cursor-pointer transition-all relative flex flex-col justify-between ${
              selectedTier === 'pro_24'
                ? 'bg-gradient-to-b from-[#22180e] to-[#171412] border-[#FF7A00] ring-1 ring-[#FF7A00] shadow-xl'
                : 'bg-[#141414] border-[#2A2A2A] hover:border-gray-600'
            }`}
          >
            <div className="absolute -top-2.5 right-4 bg-[#FF7A00] text-black text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
              BEST VALUE
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#FF7A00]">
                  FULL ATHLETE SUITE
                </span>
                {selectedTier === 'pro_24' && (
                  <Check className="w-4 h-4 text-[#FF7A00]" />
                )}
              </div>
              <h3 className="text-lg font-black text-white flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-[#FF7A00]" />
                <span>PRO MASTERCLASS</span>
              </h3>
              <div className="flex items-baseline space-x-1.5 my-2">
                <span className="text-3xl font-black text-[#FF7A00] font-mono">€24.99</span>
                <span className="text-[11px] text-gray-400">one-time</span>
              </div>

              <div className="space-y-2 text-xs text-gray-200 mt-3">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                  <span>Everything in Core (€19.99)</span>
                </div>
                <div className="flex items-center space-x-2 text-purple-300 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>AI Shot Doctor Biomechanical Fixer</span>
                </div>
                <div className="flex items-center space-x-2 text-blue-300 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>Pro IQ Tactical Film Room Playbook</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" />
                  <span>Printable PDF Workbook & Unlimited Replays</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Access Passcode Setup or Verification */}
        {isCheckingStatus ? (
          <div className="p-5 rounded-2xl bg-[#141417] border border-white/[0.08] space-y-3" aria-busy="true">
            <SkeletonBlock className="h-4 w-44 rounded-md" />
            <SkeletonBlock className="h-11 w-full rounded-xl" />
            <SkeletonBlock className="h-11 w-full rounded-xl" />
          </div>
        ) : !isPasscodeConfigured ? (
          <form onSubmit={handleSetupPasscode} className="p-4 sm:p-5 rounded-2xl bg-[#141414] border border-[#FF7A00]/40 space-y-3">
            <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-[#FF7A00]">
              <KeyRound className="w-4 h-4" />
              <span>First-Run Access Code Setup</span>
            </div>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              No access password is set yet. Set your access code below to protect tier unlocking (locks automatically once claimed).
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
                  className="w-full bg-[#0E0E0E] border border-[#2E2E2E] focus:border-[#FF7A00] focus:outline-none rounded-xl pl-10 pr-10 py-3 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowSetupPasscode((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  aria-label="Toggle passcode visibility"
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
                  className="w-full bg-[#0E0E0E] border border-[#2E2E2E] focus:border-[#FF7A00] focus:outline-none rounded-xl pl-10 pr-4 py-3 text-xs text-white"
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
          <form onSubmit={handleVerifyAccess} className="space-y-3">
            <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626] space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-gray-400">
                <label htmlFor="paywall-passcode-input" className="flex items-center space-x-1.5 font-bold text-gray-200 uppercase tracking-wider">
                  <KeyRound className="w-3.5 h-3.5 text-[#FF7A00]" />
                  <span>Access Password</span>
                </label>
                <span className="font-mono text-[10px] text-gray-500">
                  Status: {isPaid ? (currentTier === 'pro_24' ? 'PRO €24.99' : 'CORE €19.99') : 'FREE PREVIEW'}
                </span>
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="paywall-passcode-input"
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter access code to unlock"
                  autoComplete="current-password"
                  className="w-full bg-[#0E0E0E] border border-[#2E2E2E] focus:border-[#FF7A00] focus:outline-none rounded-xl pl-10 pr-10 py-3 text-xs text-white"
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

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-4 rounded-2xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-black text-xs sm:text-sm tracking-wider transition-all shadow-xl shadow-[#FF7A00]/25 flex items-center justify-center space-x-2"
            >
              {isProcessing ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    {selectedTier === 'pro_24'
                      ? 'UNLOCK PRO MASTERCLASS (€24.99)'
                      : 'UNLOCK NEXTREP CORE (€19.99)'}
                  </span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-gray-500 flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF7A00]" />
                <span>
                  Verified on server ({passcodeSource === 'env' ? 'environment lock' : 'claimed lock'})
                </span>
              </span>

              {isPaid && (
                <button
                  type="button"
                  onClick={() => {
                    onRevokePurchase();
                    onClose();
                  }}
                  className="py-1.5 px-3 rounded-xl bg-red-950/40 hover:bg-red-900/50 border border-red-800/50 text-red-300 text-[11px] font-bold transition-colors flex items-center space-x-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset to Preview</span>
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
