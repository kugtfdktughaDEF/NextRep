import React from 'react';
import { X, Film, Lock } from 'lucide-react';
import { PLANNED_FILM_CATEGORIES } from '../types/filmStudy';

interface FilmRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  isProTier?: boolean;
  onUpgradeToPro?: () => void;
}

/**
 * Preserved legacy playbook archive while Film Study is in Coming Soon phase.
 * Kept intentionally non-interactive so users cannot enter unfinished Film Study modules.
 */
export const PRESERVED_TACTICAL_PLAYBOOK_ARCHIVE = [
  {
    title: 'Attacking Drop Coverage in Pick-and-Roll',
    category: 'Offensive PnR Reads',
    diagram: 'Ball Handler [1] drives off [5] screen. Defender drops 3 meters back to protect rim.',
    keyReads: [
      'Read 1: If drop defender stays below foul line, pull up for the uncontested elbow jumper immediately.',
      'Read 2: If drop defender hedges up late, snake dribble across his body to put your primary defender in jail on your back hip.',
      'Read 3: If weak-side low man pinches into the lane to tag your roller [5], kick out to the weak-side corner 3 shooter.'
    ],
    coachingTip: 'Do not rush downhill into the drop center. Maintain deceleration control and shoot over the drop.'
  },
  {
    title: 'The "Spain" Pick-and-Roll Counter',
    category: 'Advanced Playbook',
    diagram: 'Guard [1] uses high screen from Center [5], while Guard [2] back-screens the Center\'s defender.',
    keyReads: [
      'The back-screen completely blinds the opposing rim protector.',
      'Creates an automatic lob to [5] or wide-open pop for [2] to the top of the arc.',
      'Extremely difficult to switch because the screener of the screener has spatial advantage.'
    ],
    coachingTip: 'Screen angle must be precise. Set contact on the tailbone of the drop defender.'
  },
  {
    title: 'Nail Defense & Low-Man "X-Out" Rotations',
    category: 'Defensive System IQ',
    diagram: 'Ball penetrates from wing. Nail defender stunt-contests, low-man tags roller, top guard X-outs.',
    keyReads: [
      'The nail defender must show hands to shrink the floor without overcommitting.',
      'The low-man is responsible for protecting the basket until the big recovers.',
      'Weak-side wing must sprint to close out on the first pass (the X-out).'
    ],
    coachingTip: 'Communicate with loud tags: "I got low man!" Vocal clarity saves 8-12 points per game.'
  }
];

export const FilmRoomModal: React.FC<FilmRoomModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto safe-area-pt safe-area-pb">
      <div className="bg-[#141417] border border-white/10 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Film Study modal"
          className="absolute top-5 right-5 text-gray-400 hover:text-white p-1.5 rounded-lg transition-colors nr-btn-press"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/40 flex items-center justify-center text-[#FF7A00] shrink-0">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#FF7A00] uppercase tracking-wider block">
                Coming Soon
              </span>
              <h3 className="text-xl font-extrabold text-white tracking-tight">FILM STUDY</h3>
            </div>
          </div>

          <p className="text-sm font-semibold text-white">
            Study the game. Understand the details. Improve your basketball IQ.
          </p>
          <p className="text-xs text-gray-400 leading-relaxed">
            NEXTREP Film Study is being developed to bring professional basketball video analysis and learning resources directly into your development journey.
          </p>

          <div className="p-3.5 rounded-xl bg-[#0F0F12] border border-white/[0.07] space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-200">
              <Lock className="w-3.5 h-3.5 text-[#FF7A00]" />
              <span>Planned Film Categories</span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              {PLANNED_FILM_CATEGORIES.map((c) => c.category).join(' · ')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-bold text-xs tracking-wide nr-btn-press"
          >
            Back to NEXTREP
          </button>
        </div>
      </div>
    </div>
  );
};
