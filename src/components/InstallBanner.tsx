import React, { useState, useEffect } from 'react';
import { Smartphone, Download, X, ArrowRight, Sparkles } from 'lucide-react';

interface InstallBannerProps {
  onOpenInstallModal: () => void;
  deferredPrompt?: any;
  onNativeInstall?: () => void;
}

export const InstallBanner: React.FC<InstallBannerProps> = ({
  onOpenInstallModal,
  deferredPrompt,
  onNativeInstall
}) => {
  const [dismissed, setDismissed] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if already running in standalone mode (already added to home screen)
    if (typeof window !== 'undefined') {
      const isStandaloneMode = 
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      setIsStandalone(isStandaloneMode);

      const hasDismissed = localStorage.getItem('nextrep_install_banner_dismissed');
      if (hasDismissed) setDismissed(true);
    }
  }, []);

  if (dismissed || isStandalone) return null;

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('nextrep_install_banner_dismissed', 'true');
  };

  return (
    <div className="bg-gradient-to-r from-[#1C1710] via-[#21180E] to-[#161616] border border-[#FF7A00]/40 rounded-2xl p-3.5 shadow-lg relative flex items-center justify-between gap-3">
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl bg-[#FF7A00] flex items-center justify-center font-black text-black text-xs shrink-0 shadow-md shadow-[#FF7A00]/25">
          <Smartphone className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-1.5">
            <span className="text-xs font-black text-white">Add NEXTREP to Home Screen</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-[#FF7A00]/20 text-[#FF7A00]">
              App Mode
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Launch with 1 tap like an app—no search engines or browser bars needed.
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2 shrink-0">
        <button
          onClick={deferredPrompt && onNativeInstall ? onNativeInstall : onOpenInstallModal}
          className="px-3 py-1.5 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black font-extrabold text-[11px] tracking-wide transition-all shadow-md shadow-[#FF7A00]/20 flex items-center space-x-1"
        >
          <span>{deferredPrompt ? 'INSTALL' : 'HOW TO ADD'}</span>
          <ArrowRight className="w-3 h-3" />
        </button>

        <button
          onClick={handleDismiss}
          className="text-gray-500 hover:text-gray-300 p-1"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
