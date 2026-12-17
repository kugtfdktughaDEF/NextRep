import { 
  UserProfile, 
  TrainingProgram, 
  SkillTestRecord, 
  WorkbookData, 
  DailyWorkout 
} from '../types/basketball';

const PROFILE_KEY = 'nextrep_user_profile';
const PROGRAM_KEY = 'nextrep_active_program';
const SKILL_TESTS_KEY = 'nextrep_skill_tests';
const WORKBOOK_KEY = 'nextrep_workbook_data';
const COMPLETED_WORKOUTS_KEY = 'nextrep_completed_workouts';
const REMINDER_SETTINGS_KEY = 'nextrep_reminder_settings';

export interface ReminderSettings {
  enabled: boolean;
  time: string;
  daysOfWeek: number[];
  soundEnabled: boolean;
  lastNotifiedDate?: string;
}

export const StorageService = {
  getProfile(): UserProfile | null {
    try {
      const data = localStorage.getItem(PROFILE_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  saveProfile(profile: UserProfile): void {
    profile.updatedAt = new Date().toISOString();
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  },

  getProgram(): TrainingProgram | null {
    try {
      const data = localStorage.getItem(PROGRAM_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  saveProgram(program: TrainingProgram): void {
    program.updatedAt = new Date().toISOString();
    localStorage.setItem(PROGRAM_KEY, JSON.stringify(program));
  },

  getSkillTests(): SkillTestRecord[] {
    try {
      const data = localStorage.getItem(SKILL_TESTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveSkillTest(test: SkillTestRecord): SkillTestRecord[] {
    const list = this.getSkillTests();
    const updated = [test, ...list];
    localStorage.setItem(SKILL_TESTS_KEY, JSON.stringify(updated));
    return updated;
  },

  getWorkbook(): WorkbookData {
    const defaultWorkbook: WorkbookData = {
      startingAssessment: {
        strengths: 'Shooting off the catch, quick first step',
        weaknesses: 'Deceleration pull-ups, off-hand ball security against physical pressure',
        targetPriorities: 'Consistent 3-point stroke, mid-range separation, lateral recovery speed',
        initialFreeThrowPct: 68,
        initialVerticalCm: 55,
      },
      personalGoals: {
        primary30DayGoal: 'Complete 16 dedicated basketball sessions and increase free-throw percentage to 80%+',
        inSeasonTarget: 'Become the primary crunch-time playmaker with zero turnover pressure',
        nonNegotiableHabit: 'Daily 10-minute ankle and hip mobility before every session',
      },
      weeklyReviews: [
        {
          weekNumber: 1,
          biggestBreakthrough: 'Felt my balance and dip sync together during catch-and-shoot reps.',
          mainObstacle: 'Felt calf fatigue during line hops; adjusted pacing.',
          skillsFeltSharper: '1-2 footwork entering shot pocket.',
          selfRating: 4,
        }
      ],
      finalReview: {
        top3Achievements: '',
        gameplayTransferObservation: '',
        nextPhaseRoadmap: '',
        programSatisfaction: 5,
      }
    };

    try {
      const data = localStorage.getItem(WORKBOOK_KEY);
      return data ? { ...defaultWorkbook, ...JSON.parse(data) } : defaultWorkbook;
    } catch {
      return defaultWorkbook;
    }
  },

  saveWorkbook(wb: WorkbookData): void {
    localStorage.setItem(WORKBOOK_KEY, JSON.stringify(wb));
  },

  // Mark workout complete with reflection
  recordWorkoutCompletion(params: {
    workoutId: string;
    weekNumber: number;
    dayNumber: number;
    reflection?: DailyWorkout['reflection'];
    completedSetsMap?: Record<string, number>;
  }): TrainingProgram | null {
    const program = this.getProgram();
    if (!program) return null;

    for (const week of program.weeks) {
      if (week.weekNumber === params.weekNumber) {
        for (const day of week.days) {
          if (day.id === params.workoutId || day.dayNumber === params.dayNumber) {
            day.completed = true;
            day.completedAt = new Date().toISOString();
            if (params.reflection) day.reflection = params.reflection;
            if (params.completedSetsMap) day.completedSetsMap = params.completedSetsMap;
          }
        }
      }
    }

    this.saveProgram(program);

    // Save history log entry
    const history = this.getWorkoutHistory();
    const existingIndex = history.findIndex(h => h.workoutId === params.workoutId);
    const entry = {
      workoutId: params.workoutId,
      weekNumber: params.weekNumber,
      dayNumber: params.dayNumber,
      completedAt: new Date().toISOString(),
      reflection: params.reflection,
      completedSetsMap: params.completedSetsMap
    };

    if (existingIndex >= 0) {
      history[existingIndex] = entry;
    } else {
      history.push(entry);
    }
    localStorage.setItem(COMPLETED_WORKOUTS_KEY, JSON.stringify(history));

    return program;
  },

  // Save in-progress workout sets without marking completed
  saveWorkoutProgress(params: {
    workoutId: string;
    weekNumber: number;
    dayNumber?: number;
    completedSetsMap: Record<string, number>;
  }): TrainingProgram | null {
    const program = this.getProgram();
    if (!program) return null;

    for (const week of program.weeks) {
      if (week.weekNumber === params.weekNumber) {
        for (const day of week.days) {
          if (day.id === params.workoutId || (params.dayNumber !== undefined && day.dayNumber === params.dayNumber)) {
            day.completedSetsMap = { ...(day.completedSetsMap || {}), ...params.completedSetsMap };
          }
        }
      }
    }

    this.saveProgram(program);
    return program;
  },

  // Daily Push Reminder Preferences
  getReminderSettings(): ReminderSettings {
    const defaults: ReminderSettings = {
      enabled: false,
      time: '08:30',
      daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
      soundEnabled: true,
      lastNotifiedDate: undefined
    };
    try {
      const data = localStorage.getItem(REMINDER_SETTINGS_KEY);
      return data ? { ...defaults, ...JSON.parse(data) } : defaults;
    } catch {
      return defaults;
    }
  },

  saveReminderSettings(settings: ReminderSettings): void {
    localStorage.setItem(REMINDER_SETTINGS_KEY, JSON.stringify(settings));
  },

  getWorkoutHistory(): Array<{
    workoutId: string;
    weekNumber: number;
    dayNumber: number;
    completedAt: string;
    reflection?: DailyWorkout['reflection'];
    completedSetsMap?: Record<string, number>;
  }> {
    try {
      const data = localStorage.getItem(COMPLETED_WORKOUTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  calculateStreak(): number {
    const history = this.getWorkoutHistory();
    if (!history.length) return 0;

    const dates = Array.from(
      new Set(
        history.map(h => new Date(h.completedAt).toISOString().split('T')[0])
      )
    ).sort().reverse();

    if (!dates.length) return 0;

    const today = new Date().toISOString().split('T')[0];
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toISOString().split('T')[0];

    if (dates[0] !== today && dates[0] !== yesterday) {
      return 0;
    }

    let streak = 0;
    let expectedDate = new Date(dates[0]);

    for (const dateStr of dates) {
      const d = new Date(dateStr);
      const diffDays = Math.round(
        (expectedDate.getTime() - d.getTime()) / (1000 * 3600 * 24)
      );

      if (diffDays === 0) {
        streak++;
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  },

  resetProgramData(): void {
    localStorage.removeItem(PROGRAM_KEY);
    localStorage.removeItem(COMPLETED_WORKOUTS_KEY);
    localStorage.removeItem(WORKBOOK_KEY);
    localStorage.removeItem(SKILL_TESTS_KEY);
  },

  resetAllData(): void {
    localStorage.clear();
  }
};
