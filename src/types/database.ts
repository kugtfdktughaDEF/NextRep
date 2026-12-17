import { BasketballPosition, ExperienceLevel } from './basketball';

export type ProgramStatus = 'active' | 'completed' | 'paused' | 'archived';
export type HomeOrAway = 'home' | 'away' | 'neutral';
export type WorkoutCompletionStatus = 'pending' | 'in_progress' | 'completed' | 'skipped';

export type ProfileRow = {
  id: string;
  display_name: string;
  age: number | null;
  height: string | null;
  position: BasketballPosition | null;
  experience_level: ExperienceLevel | null;
  is_minor: boolean;
  guardian_consent_verified: boolean;
  privacy_mode: 'private';
  created_at: string;
  updated_at: string;
};

export type SeasonRow = {
  id: string;
  player_id: string;
  team_name: string;
  competition: string;
  season_name: string;
  start_date: string;
  end_date: string | null;
  created_at: string;
  updated_at: string;
};

export type GameRow = {
  id: string;
  player_id: string;
  season_id: string | null;
  opponent: string;
  game_date: string;
  home_or_away: HomeOrAway;
  team_score: number | null;
  opponent_score: number | null;
  points: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  turnovers: number;
  minutes: number;
  fouls: number;
  field_goals_made: number;
  field_goals_attempted: number;
  three_pointers_made: number;
  three_pointers_attempted: number;
  free_throws_made: number;
  free_throws_attempted: number;
  created_at: string;
};

export type ProgramRow = {
  id: string;
  player_id: string;
  program_name: string;
  start_date: string;
  end_date: string | null;
  status: ProgramStatus;
  created_at: string;
};

export type WorkoutLogRow = {
  id: string;
  player_id: string;
  program_id: string;
  workout_number: number;
  workout_date: string;
  completion_status: WorkoutCompletionStatus;
  completed_exercises: Array<{
    exerciseId: string;
    setsCompleted: number;
    targetSets: number;
  }>;
  rpe_score: number | null;
  created_at: string;
};

export type SkillAssessmentRow = {
  id: string;
  player_id: string;
  program_id: string | null;
  assessment_type: string;
  skill_category: string;
  test_name: string;
  result: number;
  unit: string;
  assessment_date: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Omit<ProfileRow, 'is_minor' | 'created_at' | 'updated_at'> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<ProfileRow, 'id' | 'is_minor' | 'created_at'>>;
        Relationships: [];
      };
      seasons: {
        Row: SeasonRow;
        Insert: Omit<SeasonRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<SeasonRow, 'id' | 'player_id' | 'created_at'>>;
        Relationships: [];
      };
      games: {
        Row: GameRow;
        Insert: Omit<GameRow, 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<GameRow, 'id' | 'player_id' | 'created_at'>>;
        Relationships: [];
      };
      programs: {
        Row: ProgramRow;
        Insert: Omit<ProgramRow, 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<ProgramRow, 'id' | 'player_id' | 'created_at'>>;
        Relationships: [];
      };
      workout_logs: {
        Row: WorkoutLogRow;
        Insert: Omit<WorkoutLogRow, 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<WorkoutLogRow, 'id' | 'player_id' | 'created_at'>>;
        Relationships: [];
      };
      skill_assessments: {
        Row: SkillAssessmentRow;
        Insert: Omit<SkillAssessmentRow, 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<SkillAssessmentRow, 'id' | 'player_id' | 'created_at'>>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_authorized_admin_for_player: {
        Args: { target_player_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
