import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import {
  DiscoverMovieFilters,
  ICompanySearchResponse,
  IGenreListResponse,
  IKeywordSearchResponse,
  IMovieAlternativeTitlesResponse,
  IMovieCollectionDetails,
  IMovieCredits,
  IMovieDetails,
  IMovieExternalIds,
  IMovieImagesResponse,
  IMovieKeywordsResponse,
  IMovieObject,
  IMovieReleaseDatesResponse,
  IMovieReviewResponse,
  IMovieTranslationsResponse,
  IMovieVideosResponse,
  IPersonSearchResponse,
  IWatchProviderListResponse,
} from './interfaces/movie';

type QueryValue = string | number | boolean | undefined;

@Injectable({
  providedIn: 'root',
})
export class STmdbService {
  private readonly apiUrl = 'https://api.themoviedb.org/3';
  private readonly apiKey = '12750ec3e9ba2e3e62363d9b46fc42b8';
  private genresRequest?: Observable<IGenreListResponse>;

  constructor(private readonly http: HttpClient) {}

  getMovies(genreId: number, page = 1): Observable<IMovieObject> {
    return this.discoverMovies({ with_genres: String(genreId), page });
  }

  discoverMovies(filters: DiscoverMovieFilters): Observable<IMovieObject> {
    return this.request<IMovieObject>(
      '/discover/movie',
      this.createParams(filters)
    );
  }

  searchMovies(
    query: string,
    page = 1,
    language = 'en-US',
    region?: string
  ): Observable<IMovieObject> {
    return this.request<IMovieObject>(
      '/search/movie',
      this.createParams({ query, page, language, region })
    );
  }

  getTrending(
    timeWindow: 'day' | 'week' = 'week',
    page = 1
  ): Observable<IMovieObject> {
    return this.request<IMovieObject>(
      `/trending/movie/${timeWindow}`,
      this.createParams({ page })
    );
  }

  getPopularMovies(page = 1, region?: string): Observable<IMovieObject> {
    return this.movieList('/movie/popular', page, region);
  }

  getNowPlayingMovies(page = 1, region?: string): Observable<IMovieObject> {
    return this.movieList('/movie/now_playing', page, region);
  }

  getUpcomingMovies(page = 1, region?: string): Observable<IMovieObject> {
    return this.movieList('/movie/upcoming', page, region);
  }

  getTopRatedMovies(page = 1, region?: string): Observable<IMovieObject> {
    return this.movieList('/movie/top_rated', page, region);
  }

  getMovieDetails(
    movieId: number,
    appendToResponse: readonly string[] = []
  ): Observable<IMovieDetails> {
    return this.request<IMovieDetails>(
      `/movie/${movieId}`,
      this.createParams({
        append_to_response: appendToResponse.length
          ? appendToResponse.join(',')
          : undefined,
      })
    );
  }

  getMovieCredits(movieId: number): Observable<IMovieCredits> {
    return this.request<IMovieCredits>(`/movie/${movieId}/credits`);
  }

  getMovieVideos(movieId: number): Observable<IMovieVideosResponse> {
    return this.request<IMovieVideosResponse>(`/movie/${movieId}/videos`);
  }

  getMovieKeywords(movieId: number): Observable<IMovieKeywordsResponse> {
    return this.request<IMovieKeywordsResponse>(`/movie/${movieId}/keywords`);
  }

  getSimilarMovies(movieId: number, page = 1): Observable<IMovieObject> {
    return this.movieList(`/movie/${movieId}/similar`, page);
  }

  getMovieRecommendations(movieId: number, page = 1): Observable<IMovieObject> {
    return this.movieList(`/movie/${movieId}/recommendations`, page);
  }

  getMovieReviews(movieId: number, page = 1): Observable<IMovieReviewResponse> {
    return this.request<IMovieReviewResponse>(
      `/movie/${movieId}/reviews`,
      this.createParams({ page })
    );
  }

  getMovieReleaseDates(
    movieId: number
  ): Observable<IMovieReleaseDatesResponse> {
    return this.request<IMovieReleaseDatesResponse>(
      `/movie/${movieId}/release_dates`
    );
  }

  getMovieAlternativeTitles(
    movieId: number,
    country?: string
  ): Observable<IMovieAlternativeTitlesResponse> {
    return this.request<IMovieAlternativeTitlesResponse>(
      `/movie/${movieId}/alternative_titles`,
      this.createParams({ country })
    );
  }

  getMovieExternalIds(movieId: number): Observable<IMovieExternalIds> {
    return this.request<IMovieExternalIds>(`/movie/${movieId}/external_ids`);
  }

  getMovieImages(
    movieId: number,
    includeImageLanguage = 'en,null'
  ): Observable<IMovieImagesResponse> {
    return this.request<IMovieImagesResponse>(
      `/movie/${movieId}/images`,
      this.createParams({ include_image_language: includeImageLanguage })
    );
  }

  getMovieTranslations(
    movieId: number
  ): Observable<IMovieTranslationsResponse> {
    return this.request<IMovieTranslationsResponse>(
      `/movie/${movieId}/translations`
    );
  }

  getCollectionDetails(
    collectionId: number
  ): Observable<IMovieCollectionDetails> {
    return this.request<IMovieCollectionDetails>(
      `/collection/${collectionId}`
    );
  }

  getGenres(): Observable<IGenreListResponse> {
    this.genresRequest ??= this.request<IGenreListResponse>(
      '/genre/movie/list'
    ).pipe(shareReplay({ bufferSize: 1, refCount: false }));
    return this.genresRequest;
  }

  getMovieWatchProviderList(
    region?: string
  ): Observable<IWatchProviderListResponse> {
    return this.request<IWatchProviderListResponse>(
      '/watch/providers/movie',
      this.createParams({ watch_region: region })
    );
  }

  searchPeople(query: string, page = 1): Observable<IPersonSearchResponse> {
    return this.request<IPersonSearchResponse>(
      '/search/person',
      this.createParams({ query, page })
    );
  }

  searchCompanies(
    query: string,
    page = 1
  ): Observable<ICompanySearchResponse> {
    return this.request<ICompanySearchResponse>(
      '/search/company',
      this.createParams({ query, page })
    );
  }

  searchKeywords(query: string, page = 1): Observable<IKeywordSearchResponse> {
    return this.request<IKeywordSearchResponse>(
      '/search/keyword',
      this.createParams({ query, page })
    );
  }

  private movieList(
    path: string,
    page: number,
    region?: string
  ): Observable<IMovieObject> {
    return this.request<IMovieObject>(path, this.createParams({ page, region }));
  }

  private request<T>(
    path: string,
    params = new HttpParams()
  ): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}${path}`, {
      params: params.set('api_key', this.apiKey),
    });
  }

  private createParams(values: Record<string, QueryValue>): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return params;
  }
}
