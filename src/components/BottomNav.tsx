import React from 'react';
import { motion } from 'motion/react';
import {
  Home,
  Calendar,
  CalendarRange,
  PlayCircle,
  TrendingUp,
  Film,
  BookOpen,
  User
} from 'lucide-react';

export type TabKey =
  | 'dashboard'
  | 'calendar'
  | 'program'
  | 'workout'
  | 'progress'
  | 'film_study'
  | 'workbook'
  | 'profile';

interface BottomNavProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  hasActiveWorkout: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  hasActiveWorkout
}) => {
  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode; badge?: boolean }> = [
    { key: 'dashboard', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { key: 'calendar', label: 'Calendar', icon: <Calendar className="w-4 h-4" /> },
    { key: 'program', label: 'Program', icon: <CalendarRange className="w-4 h-4" /> },
    {
      key: 'workout',
      label: 'Workout',
      icon: <PlayCircle className="w-4 h-4" />,
      badge: hasActiveWorkout
    },
    { key: 'progress', label: 'Progress', icon: <TrendingUp className="w-4 h-4" /> },
    { key: 'film_study', label: 'Film', icon: <Film className="w-4 h-4" /> },
    { key: 'workbook', label: 'Journal', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> }
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#121215]/95 backdrop-blur-md border-t border-white/[0.08] py-1 px-1 safe-area-pb"
    >
      <div className="max-w-2xl mx-auto grid grid-cols-8 gap-0.5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectTab(tab.key)}
              className={`relative flex flex-col items-center justify-center min-h-[44px] py-1 px-0.5 rounded-xl transition-colors nr-btn-press ${
                isActive ? 'text-[#FF7A00]' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-indicator"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute top-0 w-5 h-0.5 bg-[#FF7A00] rounded-full"
                />
              )}
              <div className="relative">
                {tab.icon}
                {tab.badge && (
                  <span className="absolute -top-0.5 -right-1 w-2 h-2 bg-[#FF7A00] rounded-full ring-2 ring-[#121215]" />
                )}
              </div>
              <span className="text-[9px] sm:text-[10px] mt-0.5 tracking-tight font-semibold truncate w-full text-center">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
