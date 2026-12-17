import React, { useState } from 'react';
import { X, Sparkles, Brain, CheckCircle2 } from 'lucide-react';

interface ShotDoctorModalProps {
  isOpen: boolean;
  onClose: () => void;
  isProTier: boolean;
  onUpgradeToPro: () => void;
}

export const ShotDoctorModal: React.FC<ShotDoctorModalProps> = ({
  isOpen,
  onClose,
  isProTier,
  onUpgradeToPro
}) => {
  const [selectedIssue, setSelectedIssue] = useState<string>('front_rim');
  const [analyzing, setAnalyzing] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<any | null>(null);

  if (!isOpen) return null;

  const shootingIssues = [
    {
      id: 'front_rim',
      title: 'Consistently Hitting Front Rim',
      symptom: 'Shots fall short, especially late in games or off the dribble.'
    },
    {
      id: 'left_right_spray',
      title: 'Inconsistent Left / Right Spray',
      symptom: 'Ball misses side-to-side; lack of directional alignment.'
    },
    {
      id: 'flat_arc',
      title: 'Flat Trajectory / No Margin for Error',
      symptom: 'Ball comes in hot and rattles out off the back iron.'
    },
    {
      id: 'hitch_pause',
      title: 'Hitch / Disconnected Energy Transfer',
      symptom: 'Shooting motion stops at forehead before releasing.'
    },
    {
      id: 'guide_hand_thumb',
      title: 'Guide Hand Thumb Interference',
      symptom: 'Left/off-hand pushes ball and adds undesirable side-spin.'
    }
  ];

  const runDiagnostic = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      const diagnostics: Record<string, any> = {
        front_rim: {
          rootCause: 'Energy leakage between knee dip and elbow elevation. You are jumping first, reaching apex, and attempting to generate power with upper arm alone rather than one synchronized kinetic wave.',
          biomechanicalFix: 'Initiate ball lift as your hips begin to rise, not after you reach the top of your jump. Release on the upward ascent (early release timing).',
          remedyDrill: 'Dip & Rise Rollers (30 Reps)',
          cues: ['Dip the ball to waist at identical time as knee bend', 'Middle finger leaves ball before feet reach maximum elevation', 'Hold wrist snap through the net']
        },
        left_right_spray: {
          rootCause: 'Shooting elbow is flared outside your shoulder frame, or index/middle fingers are not centered over the valve/ball seam at the set point.',
          biomechanicalFix: 'Align shooting foot, hip, and elbow with the target rim. Keep dominant shoulder slightly forward (10-15 degree tilt).',
          remedyDrill: 'Single-Hand Seated Line Release (25 Makes)',
          cues: ['Index finger centered on the seam', 'Elbow stays tucked inside the shoulder line', 'Follow-through points directly into cylinder']
        },
        flat_arc: {
          rootCause: 'Releasing with elbow lower than eye line. Extending forward instead of up into the rafters.',
          biomechanicalFix: 'Set point must elevate above forehead level before release. Finish with elbow finishing above your eyebrow.',
          remedyDrill: 'Chair High-Angle Form Flushes (20 Makes)',
          cues: ['Elbow finishes above your eyebrow line', 'Imagine reaching up over an open telephone booth', 'Target a 45° to 50° entry angle']
        },
        hitch_pause: {
          rootCause: 'Two-motion jumper mechanics without sufficient leg spring. Stopping the ball at the top kills momentum.',
          biomechanicalFix: 'Shift to a rhythmic one-motion kinetic chain. The basketball should never stop moving from the catch into the release.',
          remedyDrill: 'Fluid Continuous Catch-to-Sky Flow (30 Reps)',
          cues: ['Keep the ball in continuous motion', 'No pause at the top of the head', 'Effortless spring from balls of the feet']
        },
        guide_hand_thumb: {
          rootCause: 'Using non-dominant thumb to add propulsion or balance to a loose shooting hand grip.',
          biomechanicalFix: 'Guide hand role is strictly stabilization until set point. It peels off cleanly before the shooting hand snaps.',
          remedyDrill: 'Coin Between Guide Thumb & Index Pinch (20 Makes)',
          cues: ['Hold a small coin or pen between guide thumb and forefinger', 'Guide hand stays still like a statue', 'Shooting hand snaps freely']
        }
      };

      setDiagnosticResult(diagnostics[selectedIssue] || diagnostics.front_rim);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto safe-area-pt safe-area-pb">
      <div className="bg-[#1C1C1C] border-2 border-purple-500/70 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white p-1 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-500/50 flex items-center justify-center text-purple-400">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-purple-900/40 text-purple-300 border border-purple-700/50 tracking-widest">
                EXCLUSIVE €24.99 PRO FEATURE
              </span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tight mt-0.5">
              AI SHOT DOCTOR & BIOMECHANICAL FIXER
            </h3>
          </div>
        </div>

        {!isProTier ? (
          <div className="text-center py-6 p-4 rounded-2xl bg-[#141414] border border-[#2B2B2B] space-y-4">
            <Sparkles className="w-10 h-10 text-purple-400 mx-auto" />
            <div>
              <h4 className="text-lg font-black text-white">PRO MASTERCLASS FEATURE</h4>
              <p className="text-xs text-gray-400 max-w-sm mx-auto mt-1">
                The AI Shot Doctor diagnoses kinetic energy leaks, thumb flicks, flat arc trajectories, and hitch mechanics with personalized drill prescriptions.
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                onUpgradeToPro();
              }}
              className="px-6 py-3 rounded-2xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-black text-xs tracking-wider transition-all shadow-lg shadow-[#FF7A00]/25"
            >
              UPGRADE TO PRO MASTERCLASS (€24.99)
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-2">
                Select Your Current Shooting Inconsistency
              </label>
              <div className="space-y-2">
                {shootingIssues.map((issue) => {
                  const isSelected = selectedIssue === issue.id;
                  return (
                    <div
                      key={issue.id}
                      onClick={() => {
                        setSelectedIssue(issue.id);
                        setDiagnosticResult(null);
                      }}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-purple-950/30 border-purple-500 text-white ring-1 ring-purple-500'
                          : 'bg-[#141414] border-[#2A2A2A] text-gray-300 hover:border-gray-600'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold">{issue.title}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-purple-400" />}
                      </div>
                      <p className="text-[11px] text-gray-400 mt-0.5">{issue.symptom}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={runDiagnostic}
              disabled={analyzing}
              className="w-full py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs tracking-wider transition-all shadow-lg shadow-purple-600/30 flex items-center justify-center space-x-2"
            >
              {analyzing ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Brain className="w-4 h-4" />
                  <span>ANALYZE BIOMECHANICS & PRESCRIBE FIX</span>
                </>
              )}
            </button>

            {diagnosticResult && (
              <div className="p-4 rounded-2xl bg-[#141414] border border-purple-500/40 space-y-3 animate-fadeIn">
                <div>
                  <span className="text-[10px] font-black uppercase text-purple-400 tracking-wider block mb-1">
                    Biomechanical Root Cause
                  </span>
                  <p className="text-xs text-gray-200 leading-relaxed">
                    {diagnosticResult.rootCause}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-800/40 text-xs text-purple-200">
                  <strong className="block text-white font-bold mb-0.5">The Technical Fix:</strong>
                  {diagnosticResult.biomechanicalFix}
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1">
                    Targeted Remedy Drill: <strong className="text-white">{diagnosticResult.remedyDrill}</strong>
                  </span>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-gray-300">
                    {diagnosticResult.cues.map((c: string, idx: number) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
