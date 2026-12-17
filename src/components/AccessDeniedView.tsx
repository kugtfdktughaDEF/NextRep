import React from 'react';
import { Lock, Award, CheckCircle2 } from 'lucide-react';

interface AccessDeniedViewProps {
  onUnlock: () => void;
  onGoHome: () => void;
}

export const AccessDeniedView: React.FC<AccessDeniedViewProps> = ({
  onUnlock,
  onGoHome
}) => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#1C1C1C] border border-[#2E2E2E] rounded-3xl p-6 sm:p-8 text-center shadow-2xl space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-red-950/40 border border-red-700/60 flex items-center justify-center mx-auto text-red-400">
          <Lock className="w-8 h-8" />
        </div>

        <div>
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-red-950/60 text-red-400 border border-red-800/60 tracking-wider">
            PREMIUM ACCESS REQUIRED
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight mt-2">
            ACCESS RESTRICTED
          </h2>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            This training session is reserved for verified NEXTREP PRO members. Lifetime access requires a one-time payment of €19.99–€24.99.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#262626] text-left text-xs text-gray-300 space-y-2">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
            <span>Complete 4-Week Position Progression</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
            <span>Automated Rest Interval Timer & Cues</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
            <span>Apartment-Friendly Low-Noise Alternatives</span>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            onClick={onUnlock}
            className="w-full py-3.5 rounded-2xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-extrabold text-xs tracking-wider transition-all shadow-lg shadow-[#FF7A00]/25 flex items-center justify-center space-x-2"
          >
            <Award className="w-4 h-4" />
            <span>UNLOCK LIFETIME ACCESS (€19.99)</span>
          </button>

          <button
            onClick={onGoHome}
            className="w-full py-2.5 rounded-xl bg-[#262626] hover:bg-[#303030] text-gray-400 hover:text-white text-xs font-semibold transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
