/**
 * TypeScript models for the TVmaze API (https://www.tvmaze.com/api).
 * Fields that the API may return as `null` are typed accordingly.
 */

/** Image URLs returned by TVmaze (portrait for shows, landscape for episodes). */
export interface ShowImage {
  medium: string;
  original: string;
}

/** Rating block returned by TVmaze. `average` is `null` when nobody has rated yet. */
export interface ShowRating {
  average: number | null;
}

/** A TV show as returned by `/shows`, `/shows/:id` and inside `/search/shows`. */
export interface Show {
  id: number;
  url: string;
  name: string;
  type?: string;
  language: string | null;
  genres: string[];
  status: string;
  runtime: number | null;
  averageRuntime?: number | null;
  premiered: string | null;
  ended?: string | null;
  officialSite: string | null;
  rating: ShowRating | null;
  image: ShowImage | null;
  summary: string | null;
}

/** Wrapper returned by the `/search/shows?q=` endpoint. */
export interface ShowSearchResult {
  score: number;
  show: Show;
}

/** A single episode as returned by `/shows/:id/episodes`. */
export interface Episode {
  id: number;
  url?: string;
  name: string;
  season: number;
  number: number | null;
  type?: string;
  airdate: string | null;
  airtime?: string | null;
  runtime: number | null;
  rating?: ShowRating | null;
  image: ShowImage | null;
  summary: string | null;
}
