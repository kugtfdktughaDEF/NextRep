import { BasketballPosition, ExperienceLevel } from './basketball';

/**
 * Future Film Study Video Database Models (Architecture Preparation — Phase 1)
 */
export type FilmStudyCategory =
  | 'Ball Handling'
  | 'Shooting'
  | 'Finishing'
  | 'Defense'
  | 'Playmaking'
  | 'Basketball IQ'
  | 'Position-Specific Film'
  | 'Player Film Breakdown';

export type FilmDifficultyLevel = 'foundation' | 'competitive' | 'elite';

export interface FilmVideoRecord {
  id: string;
  title: string;
  description: string;
  category: FilmStudyCategory;
  playerReferences: string[];
  positions: BasketballPosition[];
  skillCategories: string[];
  videoUrl: string;
  thumbnailUrl: string;
  difficultyLevel: FilmDifficultyLevel;
  durationSeconds?: number;
  tags: string[];
  publishedAt?: string;
}

export interface VideoBookmark {
  id: string;
  playerId: string;
  videoId: string;
  timestampSeconds?: number;
  note?: string;
  createdAt: string;
}

export interface FilmLearningProgress {
  id: string;
  playerId: string;
  videoId: string;
  watchedSeconds: number;
  completed: boolean;
  lastWatchedAt: string;
}

export const PLANNED_FILM_CATEGORIES: ReadonlyArray<{
  category: FilmStudyCategory;
  summary: string;
  focusAreas: string[];
}> = [
  {
    category: 'Ball Handling',
    summary: 'Change-of-pace hesitation, tight space escapes, and press-break footwork.',
    focusAreas: ['Pace shifts', 'Hang dribbles', 'Contact shielding']
  },
  {
    category: 'Shooting',
    summary: 'Shot preparation, off-screen footwork, and kinetic release timing.',
    focusAreas: ['Catch-and-shoot', 'Relocation', 'Pull-up balance']
  },
  {
    category: 'Finishing',
    summary: 'Rim angles, stride stops, euro steps, and floaters over length.',
    focusAreas: ['Two-foot deceleration', 'Veer finishes', 'Wrong-foot layups']
  },
  {
    category: 'Defense',
    summary: 'On-ball containment, closeout discipline, and low-man rotation timing.',
    focusAreas: ['Hip swivel', 'Stunt & recover', 'Screen navigation']
  },
  {
    category: 'Playmaking',
    summary: 'Pick-and-roll reads, weak-side skip vision, and pocket pass windows.',
    focusAreas: ['Drop coverage reads', 'Tag recognition', 'Advantage passing']
  },
  {
    category: 'Basketball IQ',
    summary: 'Spacing geometry, clock management, and off-ball cutting instincts.',
    focusAreas: ['45-degree cuts', 'Dunker spot timing', 'End-of-quarter IQ']
  },
  {
    category: 'Position-Specific Film',
    summary: 'Curated role breakdowns tailored to PG, SG, SF, PF, and C responsibilities.',
    focusAreas: ['Guard reads', 'Wing spacing', 'Big short-roll']
  },
  {
    category: 'Player Film Breakdown',
    summary: 'Frame-by-frame tactical study of signature moves and elite decision trees.',
    focusAreas: ['Footwork sequencing', 'Counter series', 'Shot selection']
  }
];
