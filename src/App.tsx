/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { 
  UserProfile, 
  TrainingProgram, 
  SkillTestRecord, 
  WorkbookData, 
  DailyWorkout,
  WorkoutReflection 
} from './types/basketball';
import { StorageService } from './services/storageService';
import { generatePersonalizedProgram } from './services/programGenerator';
import { ToastProvider, useToast } from './context/ToastContext';
import { PageTransition } from './components/ui/MotionPrimitives';
import { DashboardSkeleton } from './components/ui/Skeleton';

// Components
import { Header } from './components/Header';
import { BottomNav, TabKey } from './components/BottomNav';
import { OnboardingFlow } from './components/OnboardingFlow';
import { DashboardView } from './components/DashboardView';
import { CalendarView } from './components/CalendarView';
import { ProgramView } from './components/ProgramView';
import { WorkoutPlayer } from './components/WorkoutPlayer';
import { ProgressView } from './components/ProgressView';
import { FilmStudyComingSoonView } from './components/FilmStudyComingSoonView';
import { WorkbookView } from './components/WorkbookView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { LandingPageView } from './components/LandingPageView';
import { PaywallModal } from './components/PaywallModal';
import { ShotDoctorModal } from './components/ShotDoctorModal';
import { FilmRoomModal } from './components/FilmRoomModal';
import { InstallPwaModal } from './components/InstallPwaModal';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </MotionConfig>
  );
}

function AppContent() {
  const { showToast } = useToast();
  const [isHydrating, setIsHydrating] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [program, setProgram] = useState<TrainingProgram | null>(null);
  const [skillTests, setSkillTests] = useState<SkillTestRecord[]>([]);
  const [workbook, setWorkbook] = useState<WorkbookData>(StorageService.getWorkbook());
  const [streak, setStreak] = useState<number>(0);

  // Navigation & View State
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [activeWorkout, setActiveWorkout] = useState<DailyWorkout | null>(null);
  const [viewMode, setViewMode] = useState<'app' | 'landing'>('app');

  // Modals
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [isShotDoctorOpen, setIsShotDoctorOpen] = useState(false);
  const [isFilmRoomOpen, setIsFilmRoomOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Initial Data Load & PWA Install Listener
  useEffect(() => {
    const savedProfile = StorageService.getProfile();
    const savedProgram = StorageService.getProgram();
    const savedTests = StorageService.getSkillTests();
    const savedWorkbook = StorageService.getWorkbook();
    const currentStreak = StorageService.calculateStreak();

    setProfile(savedProfile);
    setProgram(savedProgram);
    setSkillTests(savedTests);
    setWorkbook(savedWorkbook);
    setStreak(currentStreak);

    // If no profile, start with landing or onboarding
    if (!savedProfile || !savedProfile.onboardingCompleted) {
      setViewMode('landing');
    }

    // Capture PWA install prompt event on Chromium / Android
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const hydrateTimer = window.setTimeout(() => {
      setIsHydrating(false);
    }, 180);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.clearTimeout(hydrateTimer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setIsInstallModalOpen(false);
    }
  };

  // Handle Onboarding Completion
  const handleOnboardingComplete = async (newProfile: UserProfile) => {
    StorageService.saveProfile(newProfile);
    setProfile(newProfile);

    // Generate personalized 4-week program
    const newProgram = generatePersonalizedProgram(newProfile);

    // Attempt server-side Gemini enrichment if configured
    try {
      const res = await fetch('/api/generate-program', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: newProfile })
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          if (json.data.coachingPhilosophy) {
            newProgram.coachingPhilosophy = json.data.coachingPhilosophy;
          }
          if (json.data.proTips && json.data.proTips.length) {
            newProgram.positionTips = json.data.proTips;
          }
          newProgram.source = 'gemini_ai';
        }
      }
    } catch (e) {
      console.debug('Used deterministic athletic algorithm for program');
    }

    StorageService.saveProgram(newProgram);
    setProgram(newProgram);
    setViewMode('app');
    setActiveTab('dashboard');
  };

  // Profile Updates & Program Regeneration
  const handleUpdateProfile = (updatedProfile: UserProfile, regenerateProgram: boolean) => {
    StorageService.saveProfile(updatedProfile);
    setProfile(updatedProfile);

    if (regenerateProgram) {
      const newProgram = generatePersonalizedProgram(updatedProfile);
      StorageService.saveProgram(newProgram);
      setProgram(newProgram);
    }
  };

  // Launch Workout
  const handleStartWorkout = (workout: DailyWorkout) => {
    setActiveWorkout(workout);
    setActiveTab('workout');
  };

  // Record Workout Finish
  const handleFinishWorkout = (params: {
    workoutId: string;
    weekNumber: number;
    dayNumber: number;
    reflection: WorkoutReflection;
    completedSetsMap: Record<string, number>;
  }) => {
    const updatedProgram = StorageService.recordWorkoutCompletion(params);
    if (updatedProgram) {
      setProgram(updatedProgram);
    }
    const updatedStreak = StorageService.calculateStreak();
    setStreak(updatedStreak);
    setActiveWorkout(null);
    setActiveTab('dashboard');
    showToast({
      variant: 'success',
      title: 'Session completed & logged',
      message: `RPE ${params.reflection.rpe}/10 recorded. Streak: ${updatedStreak} ${updatedStreak === 1 ? 'day' : 'days'}.`
    });
  };

  // Record Rest Day Completion
  const handleCompleteRestDay = (workout: DailyWorkout) => {
    const updatedProgram = StorageService.recordWorkoutCompletion({
      workoutId: workout.id,
      weekNumber: workout.weekNumber,
      dayNumber: workout.dayNumber,
      reflection: {
        rpe: 1,
        energyLevel: 5,
        formRating: 5,
        notes: 'Completed active recovery protocol: hydration, joint mobility, and nutrition restoration.',
        recordedAt: new Date().toISOString()
      }
    });
    if (updatedProgram) {
      setProgram(updatedProgram);
    }
    const updatedStreak = StorageService.calculateStreak();
    setStreak(updatedStreak);
    showToast({
      variant: 'success',
      title: 'Recovery day logged',
      message: 'Active recovery session recorded to your cycle.'
    });
  };

  // Record Skill Test
  const handleAddSkillTest = (test: SkillTestRecord) => {
    const updated = StorageService.saveSkillTest(test);
    setSkillTests(updated);
  };

  // Save Workbook Data
  const handleSaveWorkbook = (data: WorkbookData) => {
    StorageService.saveWorkbook(data);
    setWorkbook(data);
  };

  // Reset Program Data
  const handleResetAllData = () => {
    StorageService.resetProgramData();
    if (profile) {
      const freshProgram = generatePersonalizedProgram(profile);
      StorageService.saveProgram(freshProgram);
      setProgram(freshProgram);
    }
    setSkillTests([]);
    setWorkbook(StorageService.getWorkbook());
    setStreak(0);
    setActiveWorkout(null);
    setActiveTab('dashboard');
  };

  // Simulated purchase toggles
  const handleSimulatePurchase = (tier: 'core_19' | 'pro_24') => {
    if (profile) {
      const updated: UserProfile = { 
        ...profile, 
        isPaidUser: true, 
        paidTier: tier,
        updatedAt: new Date().toISOString()
      };
      StorageService.saveProfile(updated);
      setProfile(updated);
      showToast({
        variant: 'success',
        title: tier === 'pro_24' ? 'Pro Masterclass unlocked' : 'NEXTREP Core unlocked',
        message: 'Full training access is now active.'
      });
    }
  };

  const handleRevokePurchase = () => {
    if (profile) {
      const updated: UserProfile = { 
        ...profile, 
        isPaidUser: false, 
        paidTier: 'free_preview',
        updatedAt: new Date().toISOString()
      };
      StorageService.saveProfile(updated);
      setProfile(updated);
      showToast({
        variant: 'info',
        title: 'Switched to Free Preview',
        message: 'Access tier reset to preview mode.'
      });
    }
  };

  const handleUnlockFromWorkout = (tier: 'core_19' | 'pro_24', email: string) => {
    if (profile) {
      const updated: UserProfile = { 
        ...profile, 
        isPaidUser: true, 
        paidTier: tier, 
        email: email || profile.email,
        updatedAt: new Date().toISOString()
      };
      StorageService.saveProfile(updated);
      setProfile(updated);
      showToast({
        variant: 'success',
        title: 'Workout access unlocked',
        message: 'You now have full access to your 4-week cycle.'
      });
    }
  };

  // If user is viewing the public sales Landing Page
  if (viewMode === 'landing') {
    return (
      <>
        <LandingPageView
          onEnterApp={() => {
            setViewMode('app');
          }}
          onOpenPaywall={() => setIsPaywallOpen(true)}
        />
        <PaywallModal
          isOpen={isPaywallOpen}
          onClose={() => setIsPaywallOpen(false)}
          isPaid={profile?.isPaidUser || false}
          currentTier={profile?.paidTier}
          onSimulatePurchase={handleSimulatePurchase}
          onRevokePurchase={handleRevokePurchase}
        />
        <InstallPwaModal
          isOpen={isInstallModalOpen}
          onClose={() => setIsInstallModalOpen(false)}
          deferredPrompt={deferredPrompt}
          onNativeInstall={handleNativeInstall}
        />
      </>
    );
  }

  // If user needs onboarding
  if (!profile || !profile.onboardingCompleted || !program) {
    return (
      <div className="min-h-screen bg-[#0C0C0E] text-white">
        <header className="px-4 safe-area-pt pb-4 border-b border-white/[0.08] flex items-center justify-between max-w-xl mx-auto">
          <div className="flex items-center space-x-2">
            <img
              src="/icon.svg"
              alt="NEXTREP Logo"
              className="w-7 h-7 rounded-lg shadow-md shadow-[#FF7A00]/20 object-contain shrink-0"
            />
            <span className="font-extrabold tracking-wider text-base">NEXTREP</span>
          </div>
          <button
            onClick={() => setViewMode('landing')}
            className="text-xs text-gray-400 hover:text-white"
          >
            Overview
          </button>
        </header>
        <OnboardingFlow onComplete={handleOnboardingComplete} initialProfile={profile} />
      </div>
    );
  }

  // Workout Tab logic:
  // When free preview, renders workout player with the blurred backdrop & paywall prompt!
  const renderWorkoutTab = () => {
    const allDays = program.weeks.flatMap(w => w.days);
    const nextIncomplete = allDays.find(d => !d.completed && !d.isRestDay) || allDays[0];
    const targetWorkout = activeWorkout || nextIncomplete;

    return (
      <WorkoutPlayer
        workout={targetWorkout}
        profile={profile}
        isPaidUser={profile.isPaidUser}
        onFinishWorkout={handleFinishWorkout}
        onClose={(savedSets) => {
          if (savedSets && targetWorkout) {
            const updated = StorageService.saveWorkoutProgress({
              workoutId: targetWorkout.id,
              weekNumber: targetWorkout.weekNumber,
              completedSetsMap: savedSets
            });
            if (updated) setProgram(updated);
          }
          setActiveWorkout(null);
          setActiveTab('dashboard');
        }}
        onUnlock={handleUnlockFromWorkout}
      />
    );
  };

  const allDays = program.weeks.flatMap((w) => w.days);
  const nextIncomplete = allDays.find((d) => !d.completed) || allDays[allDays.length - 1];
  const currentWeekNumber = nextIncomplete?.weekNumber || 1;

  return (
    <div className="min-h-screen bg-[#0C0C0E] text-white flex flex-col selection:bg-[#FF7A00] selection:text-white">
      {/* Header */}
      <Header
        profile={profile}
        streak={streak}
        currentWeek={currentWeekNumber}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSettings={() => setActiveTab('profile')}
        onOpenPaywall={() => setIsPaywallOpen(true)}
        onOpenLanding={() => setViewMode('landing')}
        onOpenShotDoctor={() => setIsShotDoctorOpen(true)}
        onOpenFilmRoom={() => setActiveTab('film_study')}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />

      {/* Main Content View Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {isHydrating ? (
          <DashboardSkeleton />
        ) : (
          <PageTransition pageKey={activeTab}>
            {activeTab === 'dashboard' && (
              <DashboardView
                profile={profile}
                program={program}
                streak={streak}
                onStartWorkout={handleStartWorkout}
                onNavigateTab={setActiveTab}
                onOpenPaywall={() => setIsPaywallOpen(true)}
                onOpenShotDoctor={() => setIsShotDoctorOpen(true)}
                onOpenFilmRoom={() => setActiveTab('film_study')}
                onOpenInstallModal={() => setIsInstallModalOpen(true)}
                deferredPrompt={deferredPrompt}
                onNativeInstall={handleNativeInstall}
                onCompleteRestDay={handleCompleteRestDay}
              />
            )}

            {activeTab === 'calendar' && (
              <CalendarView
                program={program}
                profile={profile}
                streak={streak}
                onStartWorkout={handleStartWorkout}
                onCompleteRestDay={handleCompleteRestDay}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'program' && (
              <ProgramView
                program={program}
                onStartWorkout={handleStartWorkout}
              />
            )}

            {activeTab === 'workout' && renderWorkoutTab()}

            {activeTab === 'progress' && (
              <ProgressView
                program={program}
                skillTests={skillTests}
                onAddSkillTest={handleAddSkillTest}
                streak={streak}
              />
            )}

            {activeTab === 'film_study' && (
              <FilmStudyComingSoonView onBackToDashboard={() => setActiveTab('dashboard')} />
            )}

            {activeTab === 'workbook' && (
              <WorkbookView
                workbook={workbook}
                profile={profile}
                onSaveWorkbook={handleSaveWorkbook}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileSettingsView
                profile={profile}
                onUpdateProfile={handleUpdateProfile}
                onResetAllData={handleResetAllData}
                onOpenPaywall={() => setIsPaywallOpen(true)}
                onOpenInstallModal={() => setIsInstallModalOpen(true)}
              />
            )}
          </PageTransition>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
        }}
        hasActiveWorkout={!!activeWorkout}
      />

      {/* Modals */}
      <PaywallModal
        isOpen={isPaywallOpen}
        onClose={() => setIsPaywallOpen(false)}
        isPaid={profile.isPaidUser}
        currentTier={profile.paidTier}
        onSimulatePurchase={handleSimulatePurchase}
        onRevokePurchase={handleRevokePurchase}
      />

      {/* €24.99 Pro Modals */}
      <ShotDoctorModal
        isOpen={isShotDoctorOpen}
        onClose={() => setIsShotDoctorOpen(false)}
        isProTier={profile.paidTier === 'pro_24'}
        onUpgradeToPro={() => {
          setIsShotDoctorOpen(false);
          setIsPaywallOpen(true);
        }}
      />

      <FilmRoomModal
        isOpen={isFilmRoomOpen}
        onClose={() => setIsFilmRoomOpen(false)}
        isProTier={profile.paidTier === 'pro_24'}
        onUpgradeToPro={() => {
          setIsFilmRoomOpen(false);
          setIsPaywallOpen(true);
        }}
      />

      {/* Add to Home Screen / PWA Instructions Modal */}
      <InstallPwaModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onNativeInstall={handleNativeInstall}
      />
    </div>
  );
}
