import React from 'react';
import { motion } from 'motion/react';
import {
  Flame,
  ShieldCheck,
  Award,
  Brain,
  Film,
  Smartphone,
  ChevronDown,
  User,
  Home
} from 'lucide-react';
import { UserProfile } from '../types/basketball';
import { getPositionAvatar } from '../utils/avatarUtils';
import { TabKey } from './BottomNav';
import { DropdownMenu, DropdownMenuItem } from './ui/DropdownMenu';
import { AnimatedNumber } from './ui/MotionPrimitives';

interface HeaderProps {
  profile: UserProfile | null;
  streak: number;
  currentWeek: number;
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onOpenSettings: () => void;
  onOpenPaywall: () => void;
  onOpenLanding: () => void;
  onOpenShotDoctor: () => void;
  onOpenFilmRoom: () => void;
  onOpenInstallModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  streak,
  activeTab,
  onSelectTab,
  onOpenSettings,
  onOpenPaywall,
  onOpenLanding,
  onOpenShotDoctor,
  onOpenFilmRoom,
  onOpenInstallModal
}) => {
  const isPaid = profile?.isPaidUser || false;
  const isPro = profile?.paidTier === 'pro_24';

  const desktopNav: Array<{ key: TabKey; label: string }> = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'calendar', label: 'Calendar' },
    { key: 'program', label: 'Program' },
    { key: 'progress', label: 'Progress' },
    { key: 'film_study', label: 'Film Study' },
    { key: 'workbook', label: 'Workbook' }
  ];

  const menuItems: DropdownMenuItem[] = [
    {
      id: 'profile',
      label: 'Profile & Settings',
      description: `${profile?.position || 'PG'} · ${profile?.experience || 'intermediate'}`,
      icon: <User className="w-4 h-4 text-[#FF7A00]" />,
      onSelect: onOpenSettings
    },
    {
      id: 'shot_doctor',
      label: 'AI Shot Doctor',
      description: isPro ? 'Biomechanical diagnostic ready' : 'Pro Tier tool',
      icon: <Brain className="w-4 h-4 text-gray-300" />,
      onSelect: onOpenShotDoctor
    },
    {
      id: 'film_study',
      label: 'Film Study',
      description: 'Coming soon · Video breakdown hub',
      icon: <Film className="w-4 h-4 text-[#FF7A00]" />,
      onSelect: onOpenFilmRoom
    },
    {
      id: 'install',
      label: 'Install App (PWA)',
      description: 'Add NEXTREP to home screen',
      icon: <Smartphone className="w-4 h-4 text-gray-300" />,
      onSelect: onOpenInstallModal
    },
    {
      id: 'access',
      label: isPaid ? 'Manage Access Tier' : 'Unlock Full Access',
      description: isPro ? 'Pro Masterclass active' : isPaid ? 'Core License active' : 'Enter access code',
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
      tone: isPaid ? 'default' : 'accent',
      onSelect: onOpenPaywall
    },
    {
      id: 'landing',
      label: 'Platform Overview',
      description: 'View program summary page',
      icon: <Home className="w-4 h-4 text-gray-400" />,
      onSelect: onOpenLanding
    }
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#0C0C0E]/92 backdrop-blur-md border-b border-white/[0.08] px-4 safe-area-pt pb-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left nr-btn-press rounded-lg"
        >
          <img
            src="/icon.svg"
            alt="NEXTREP Logo"
            className="w-8 h-8 rounded-lg object-contain shrink-0"
          />
          <span className="font-extrabold text-lg tracking-wider text-white">NEXTREP</span>
        </button>

        {/* Zone 2: Clean Desktop Navigation Links with Animated Tab Indicator */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {desktopNav.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                className={`relative px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors nr-btn-press rounded-lg ${
                  isActive ? 'text-white' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="header-nav-indicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute left-2.5 right-2.5 -bottom-0.5 h-0.5 bg-[#FF7A00] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Athlete Dropdown Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Quiet numeric streak metric */}
          <div
            className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-gray-300 px-2.5 py-1.5 rounded-lg bg-[#141417] border border-white/[0.07]"
            title="Active training streak"
          >
            <Flame className="w-3.5 h-3.5 text-[#FF7A00]" />
            <AnimatedNumber value={streak} className="font-mono font-bold text-white" />
            <span className="text-gray-400 text-[11px]">{streak === 1 ? 'day' : 'days'}</span>
          </div>

          {!isPaid ? (
            <button
              type="button"
              onClick={onOpenPaywall}
              className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-black whitespace-nowrap shrink-0 nr-btn-press shadow-sm"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Unlock Access</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenPaywall}
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#141417] hover:bg-[#1B1B20] border border-white/[0.09] text-gray-200 whitespace-nowrap shrink-0 nr-btn-press"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isPro ? 'Pro Active' : 'Core Active'}</span>
            </button>
          )}

          {/* Morphing Dropdown Menu */}
          <DropdownMenu
            align="right"
            label="Athlete Menu"
            headerSlot={
              <div className="flex items-center gap-2.5">
                <img
                  src={getPositionAvatar(profile?.position)}
                  alt={`${profile?.position || 'Athlete'} Avatar`}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-lg object-cover border border-white/15 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {profile?.name || 'Athlete'}
                  </p>
                  <p className="text-[11px] text-gray-400 truncate">
                    {profile?.position || 'PG'} · {isPro ? 'Pro Tier' : isPaid ? 'Core Tier' : 'Preview'}
                  </p>
                </div>
              </div>
            }
            items={menuItems}
            trigger={(isOpen) => (
              <div className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-xl bg-[#141417] hover:bg-[#1B1B20] border border-white/[0.09] hover:border-[#FF7A00]/60 transition-colors cursor-pointer min-h-[40px]">
                <img
                  src={getPositionAvatar(profile?.position)}
                  alt={`${profile?.position || 'Athlete'} Avatar`}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-lg object-cover shrink-0"
                />
                <span className="hidden sm:inline text-xs font-semibold text-white truncate max-w-[76px]">
                  {profile?.name ? profile.name.split(' ')[0] : 'Athlete'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#FF7A00]' : ''
                  }`}
                />
              </div>
            )}
          />
        </div>
      </div>
    </header>
  );
};
