import React, { useState, useEffect } from 'react';
import { 
  X, 
  Smartphone, 
  Share, 
  PlusSquare, 
  MoreVertical, 
  Download, 
  CheckCircle2, 
  Sparkles, 
  Monitor, 
  Zap, 
  Check, 
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

interface InstallPwaModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt?: any;
  onNativeInstall?: () => void;
}

export const InstallPwaModal: React.FC<InstallPwaModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onNativeInstall
}) => {
  const [deviceTab, setDeviceTab] = useState<'ios' | 'android' | 'desktop'>('ios');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const ua = navigator.userAgent.toLowerCase();
      if (/iphone|ipad|ipod/.test(ua)) {
        setDeviceTab('ios');
      } else if (/android/.test(ua)) {
        setDeviceTab('android');
      } else {
        setDeviceTab('desktop');
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto safe-area-pt safe-area-pb">
      <div className="bg-[#1C1C1C] border-2 border-[#FF7A00] rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white p-1 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#FF7A00]/20 border border-[#FF7A00] flex items-center justify-center mx-auto mb-3 text-[#FF7A00]">
            <Smartphone className="w-7 h-7" />
          </div>
          <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FF7A00]/20 text-[#FF7A00] border border-[#FF7A00]/40 tracking-widest">
            INSTANT APP EXPERIENCE
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2">
            ADD TO HOME SCREEN
          </h2>
          <p className="text-xs sm:text-sm text-gray-300 mt-1 max-w-sm mx-auto">
            Use NEXTREP like a native mobile app without ever opening your search engine or browser address bar!
          </p>
        </div>

        {/* 1-Tap Install Button if Browser Supports beforeinstallprompt */}
        {deferredPrompt && onNativeInstall && (
          <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-[#2B1B0E] to-[#1E1710] border-2 border-[#FF7A00] text-center space-y-2">
            <span className="text-[10px] font-black uppercase text-[#FF7A00] tracking-wider block">
              AUTOMATIC 1-TAP INSTALL DETECTED
            </span>
            <button
              onClick={onNativeInstall}
              className="w-full py-3.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-black text-xs tracking-wider transition-all shadow-lg shadow-[#FF7A00]/25 flex items-center justify-center space-x-2"
            >
              <Download className="w-4 h-4 stroke-[3]" />
              <span>INSTALL NEXTREP APP NOW (1-TAP)</span>
            </button>
          </div>
        )}

        {/* Device Platform Selector */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          <button
            onClick={() => setDeviceTab('ios')}
            className={`py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              deviceTab === 'ios'
                ? 'bg-[#FF7A00] text-black border-[#FF7A00] font-black shadow-md shadow-[#FF7A00]/25'
                : 'bg-[#141414] text-gray-400 border-[#2A2A2A] hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>iPhone / iOS</span>
          </button>

          <button
            onClick={() => setDeviceTab('android')}
            className={`py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              deviceTab === 'android'
                ? 'bg-[#FF7A00] text-black border-[#FF7A00] font-black shadow-md shadow-[#FF7A00]/25'
                : 'bg-[#141414] text-gray-400 border-[#2A2A2A] hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android</span>
          </button>

          <button
            onClick={() => setDeviceTab('desktop')}
            className={`py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              deviceTab === 'desktop'
                ? 'bg-[#FF7A00] text-black border-[#FF7A00] font-black shadow-md shadow-[#FF7A00]/25'
                : 'bg-[#141414] text-gray-400 border-[#2A2A2A] hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
        </div>

        {/* Platform Step-by-Step Guide */}
        <div className="space-y-3.5 mb-6">
          {/* iOS INSTRUCTIONS */}
          {deviceTab === 'ios' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-blue-950/60 border border-blue-600/50 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                  <Share className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Step 1: Open in Safari & Tap "Share"
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    At the bottom bar of your iPhone Safari screen, tap the <strong className="text-white">Share</strong> button (the square with an arrow pointing upward).
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-[#FF7A00]/20 border border-[#FF7A00]/50 flex items-center justify-center text-[#FF7A00] shrink-0 mt-0.5">
                  <PlusSquare className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Step 2: Scroll Down to "Add to Home Screen"
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    In the share options list, scroll down and tap <strong className="text-white">"Add to Home Screen"</strong> (with the plus [+] icon).
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-950/60 border border-emerald-600/50 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Step 3: Tap "Add" in Top Right
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    Confirm by tapping <strong className="text-white">"Add"</strong> in the top-right corner. The NEXTREP app icon will be pinned to your home screen!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ANDROID INSTRUCTIONS */}
          {deviceTab === 'android' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-blue-950/60 border border-blue-600/50 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                  <MoreVertical className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Step 1: Tap the Three Dots (⋮) in Chrome
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    In Google Chrome or Samsung Internet, tap the three dots in the upper right corner.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-[#FF7A00]/20 border border-[#FF7A00]/50 flex items-center justify-center text-[#FF7A00] shrink-0 mt-0.5">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Step 2: Tap "Install App" or "Add to Home Screen"
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    Select <strong className="text-white">"Install app"</strong> or <strong className="text-white">"Add to Home screen"</strong> from the dropdown menu.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-950/60 border border-emerald-600/50 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Step 3: Confirm Installation
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    Tap <strong className="text-white">"Install"</strong>. NEXTREP will appear in your app drawer and home screen just like an app installed from Google Play!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* DESKTOP INSTRUCTIONS */}
          {deviceTab === 'desktop' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-blue-950/60 border border-blue-600/50 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Step 1: Click the Install Icon in the URL Bar
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    In Chrome, Edge, or Brave, click the small <strong className="text-white">Install (⊕)</strong> icon on the right side of the address bar.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] flex items-start space-x-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-950/60 border border-emerald-600/50 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    Step 2: Click "Install"
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    Confirm by clicking <strong className="text-white">"Install"</strong>. The app launches in its own dedicated, distraction-free desktop window.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Advantages Checklist */}
        <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626] space-y-2 mb-6">
          <span className="text-[10px] font-black uppercase text-[#FF7A00] tracking-wider block mb-1">
            WHY ADD TO HOME SCREEN?
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
              <span>No search engine or URL typing</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
              <span>100% full-screen native feel</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
              <span>1-tap instant launch on court</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
              <span>Saves all workouts & offline state</span>
            </div>
          </div>
        </div>

        {/* Got It Button */}
        <button
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-extrabold text-xs tracking-wider transition-all shadow-xl shadow-[#FF7A00]/25"
        >
          GOT IT, TAKE ME TO THE APP
        </button>
      </div>
    </div>
  );
};
