import { BasketballPosition, ExperienceLevel } from './basketball';
import { GameRow, ProgramRow, SeasonRow, SkillAssessmentRow, WorkoutLogRow } from './database';

/**
 * Phase 1 Architectural Preparation for Future NEXTREP Pillars:
 * 1. NEXTREP 90 (90-day / 48-workout structured development)
 * 2. NEXTREP TRACKER (Basketball statistics, fixtures, and season management)
 * 3. NEXTREP FILM STUDY (see filmStudy.ts)
 */

export type NextrepModuleKey = 'nextrep_90' | 'nextrep_tracker' | 'nextrep_film_study';

export interface NextrepModuleStatus {
  key: NextrepModuleKey;
  title: string;
  phaseTarget: string;
  status: 'active_foundation' | 'coming_soon' | 'planned';
  summary: string;
}

// ============================================================================
// 1. NEXTREP 90 Architecture Contracts
// ============================================================================
export interface Nextrep90PlanConfig {
  totalDays: 90;
  totalStructuredWorkouts: 48;
  position: BasketballPosition;
  experienceLevel: ExperienceLevel;
  phases: Array<{
    phaseNumber: 1 | 2 | 3;
    name: string;
    dayRange: [number, number];
    workoutRange: [number, number];
    objective: string;
  }>;
}

export interface Nextrep90ProgressSnapshot {
  program: ProgramRow;
  completedWorkouts: number;
  totalWorkouts: 48;
  completionRate: number;
  recentLogs: WorkoutLogRow[];
  assessments: SkillAssessmentRow[];
}

// ============================================================================
// 2. NEXTREP TRACKER Architecture Contracts
// ============================================================================
export interface UpcomingFixture {
  id: string;
  playerId: string;
  seasonId: string | null;
  opponent: string;
  scheduledAt: string;
  homeOrAway: 'home' | 'away' | 'neutral';
  venue?: string;
  competition?: string;
  notes?: string;
}

export interface SeasonAverages {
  gamesPlayed: number;
  ppg: number;
  rpg: number;
  apg: number;
  spg: number;
  bpg: number;
  topg: number;
  mpg: number;
  fgPct: number | null;
  threePtPct: number | null;
  ftPct: number | null;
}

export interface TrackerSeasonSummary {
  season: SeasonRow;
  averages: SeasonAverages;
  recentGames: GameRow[];
  upcomingFixtures: UpcomingFixture[];
}
