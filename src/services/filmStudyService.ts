import {
  FilmStudyCategory,
  FilmVideoRecord,
  FilmLearningProgress,
  VideoBookmark,
  PLANNED_FILM_CATEGORIES
} from '../types/filmStudy';

export interface FilmCatalogQuery {
  category?: FilmStudyCategory;
  search?: string;
}

/**
 * Film Study Service Architecture (Phase 1 Preparation).
 * Intentionally returns an empty, coming-soon state while preserving the
 * future service contract for video library, bookmarks, and learning progress.
 */
export const FilmStudyService = {
  getPlannedCategories() {
    return PLANNED_FILM_CATEGORIES;
  },

  async listVideos(_query?: FilmCatalogQuery): Promise<{
    status: 'coming_soon';
    items: FilmVideoRecord[];
  }> {
    return {
      status: 'coming_soon',
      items: []
    };
  },

  async listBookmarks(_playerId: string): Promise<VideoBookmark[]> {
    return [];
  },

  async getLearningProgress(_playerId: string): Promise<FilmLearningProgress[]> {
    return [];
  }
};
