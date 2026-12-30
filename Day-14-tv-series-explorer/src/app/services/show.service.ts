import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Episode, Show, ShowSearchResult } from '../models/show.model';

/**
 * Single place that talks to the TVmaze REST API.
 * Components never build URLs or call HttpClient directly – they only use this service.
 */
@Injectable({ providedIn: 'root' })
export class ShowService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api.tvmaze.com';

  /** GET /shows?page=0 – returns the first page of shows (250 items). */
  getAllShows(): Observable<Show[]> {
    const params = new HttpParams().set('page', 0);
    return this.http.get<Show[]>(`${this.baseUrl}/shows`, { params });
  }

  /** GET /shows/:id – returns the details of a single show. */
  getShowById(id: number): Observable<Show> {
    return this.http.get<Show>(`${this.baseUrl}/shows/${id}`);
  }

  /** GET /search/shows?q=name – unwraps the `{ score, show }` results into `Show[]`. */
  searchShows(name: string): Observable<Show[]> {
    const params = new HttpParams().set('q', name);
    return this.http
      .get<ShowSearchResult[]>(`${this.baseUrl}/search/shows`, { params })
      .pipe(map((results) => results.map((result) => result.show)));
  }

  /** GET /shows/:id/episodes – returns every episode of a show. */
  getEpisodesByShowId(id: number): Observable<Episode[]> {
    return this.http.get<Episode[]>(`${this.baseUrl}/shows/${id}/episodes`);
  }
}
