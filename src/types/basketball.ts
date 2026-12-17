export type BasketballPosition = 'PG' | 'SG' | 'SF' | 'PF' | 'C';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type PrimaryGoal = 
  | 'shooting' 
  | 'ball_handling' 
  | 'finishing' 
  | 'defense' 
  | 'athleticism' 
  | 'strength' 
  | 'all_around';

export type TrainingEnvironment = 'home' | 'indoor_court' | 'outdoor_court' | 'gym';
export type EquipmentItem = 
  | 'basketball' 
  | 'hoop' 
  | 'dumbbells' 
  | 'resistance_bands' 
  | 'pull_up_bar' 
  | 'bodyweight_only' 
  | 'cones_markers';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  position: BasketballPosition;
  heightCm: number;
  weightKg?: number | null;
  experience: ExperienceLevel;
  primaryGoal: PrimaryGoal;
  secondaryGoals: string[];
  daysPerWeek: number; // 3, 4, 5, 6
  sessionLengthMinutes: 15 | 20 | 30 | 45 | 60;
  equipment: EquipmentItem[];
  environment: TrainingEnvironment;
  limitations?: string;
  isPaidUser: boolean;
  paidTier?: 'free_preview' | 'core_19' | 'pro_24';
  purchaseOrderId?: string;
  onboardingCompleted: boolean;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

export type ExerciseCategory = 
  | 'warmup' 
  | 'shooting' 
  | 'ball_handling' 
  | 'footwork' 
  | 'finishing' 
  | 'defense' 
  | 'conditioning' 
  | 'athleticism'
  | 'strength' 
  | 'cooldown';

export interface ApartmentAlternative {
  name: string;
  instructions: string[];
  equipmentNeeded: string;
  silentFactor: 'completely_silent' | 'low_thud' | 'mat_friendly';
}

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  instructions: string[];
  coachingCues: string[];
  sets: number;
  reps: string; // e.g. "10 makes", "30 sec", "12 reps each"
  restSeconds: number;
  difficulty: ExperienceLevel;
  targetAttributes: string[];
  apartmentAlternative?: ApartmentAlternative;
  safetyNote?: string;
}

export interface WorkoutReflection {
  rpe: number; // 1 to 10 Borg CR10 Scale
  energyLevel: number; // 1 to 5
  notes: string;
  formRating: number; // 1 to 5
  recordedAt: string;
  fatigueZone?: 'recovery' | 'moderate' | 'hard' | 'very_hard' | 'maximum';
  fatigueLocations?: string[];
  sessionLoadScore?: number; // RPE * Duration
  recoveryProtocol?: string;
}

export interface DailyWorkout {
  id: string;
  weekNumber: number; // 1 - 4
  dayNumber: number; // 1 - 7
  title: string;
  focusArea: string;
  estimatedDurationMinutes: number;
  isRestDay: boolean;
  rationale: string;
  exercises: Exercise[];
  completed: boolean;
  completedAt?: string;
  completedSetsMap?: Record<string, number>; // exerciseId -> number of completed sets
  reflection?: WorkoutReflection;
}

export interface ProgramWeek {
  weekNumber: number;
  theme: string;
  focus: string;
  overview: string;
  days: DailyWorkout[];
}

export interface TrainingProgram {
  id: string;
  userId: string;
  title: string;
  description: string;
  generatedAt: string;
  updatedAt?: string;
  source: 'athletic_algorithm' | 'gemini_ai';
  weeks: ProgramWeek[];
  coachingPhilosophy?: string;
  positionTips?: string[];
}

export interface SkillTestRecord {
  id: string;
  testType: 'free_throws_100' | 'pound_dribble_30s' | 'lane_agility_sec' | 'three_pointers_50' | 'max_pushups' | 'form_shooting_50';
  testName: string;
  metricLabel: string;
  score: number;
  date: string;
  notes?: string;
}

export interface WorkbookData {
  startingAssessment: {
    strengths: string;
    weaknesses: string;
    targetPriorities: string;
    initialFreeThrowPct?: number;
    initialVerticalCm?: number;
  };
  personalGoals: {
    primary30DayGoal: string;
    inSeasonTarget: string;
    nonNegotiableHabit: string;
  };
  weeklyReviews: {
    weekNumber: number;
    biggestBreakthrough: string;
    mainObstacle: string;
    skillsFeltSharper: string;
    selfRating: number;
  }[];
  finalReview: {
    top3Achievements: string;
    gameplayTransferObservation: string;
    nextPhaseRoadmap: string;
    programSatisfaction: number;
  };
}
