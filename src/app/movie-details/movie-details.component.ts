import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  catchError,
  forkJoin,
  map,
  Observable,
  of,
  switchMap,
} from 'rxjs';
import {
  IMovieCollectionDetails,
  IMovieDetails,
  IMovieObject,
  IMovieReviewResponse,
  IResult,
} from '../interfaces/movie';
import { MovieCardComponent } from '../movie-card/movie-card.component';
import { STmdbService } from '../s-tmdb.service';

interface OptionalSection<T> {
  value: T | null;
  hasError: boolean;
}

interface MovieSupplementaryData {
  similar: OptionalSection<IMovieObject>;
  recommendations: OptionalSection<IMovieObject>;
  reviews: OptionalSection<IMovieReviewResponse>;
  collection: OptionalSection<IMovieCollectionDetails>;
}

type MovieDetailsResult =
  | {
      type: 'movie';
      movie: IMovieDetails;
      supplementary: MovieSupplementaryData;
    }
  | { type: 'not-found' }
  | { type: 'error' };

@Component({
  selector: 'app-movie-details',
  imports: [DatePipe, RouterLink, MovieCardComponent],
  templateUrl: './movie-details.component.html',
  styleUrl: './movie-details.component.css',
})
export class MovieDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly tmdbService = inject(STmdbService);
  private readonly destroyRef = inject(DestroyRef);

  movie: IMovieDetails | null = null;
  similarMovies: IResult[] = [];
  recommendedMovies: IResult[] = [];
  reviews: IMovieReviewResponse['results'] = [];
  collection: IMovieCollectionDetails | null = null;
  isLoading = true;
  isNotFound = false;
  loadError = '';
  sectionErrors: Record<keyof MovieSupplementaryData, boolean> = {
    similar: false,
    recommendations: false,
    reviews: false,
    collection: false,
  };

  get posterUrl(): string | null {
    return this.imageUrl(this.movie?.poster_path, 'w780');
  }

  get backdropUrl(): string | null {
    return this.imageUrl(this.movie?.backdrop_path, 'w1280');
  }

  get genreNames(): string {
    return this.movie?.genres.map((genre) => genre.name).join(', ') ?? '';
  }

  get keywords(): NonNullable<IMovieDetails['keywords']>['keywords'] {
    return this.movie?.keywords?.keywords ?? [];
  }

  get productionCountryNames(): string {
    return (
      this.movie?.production_countries
        ?.map((country) => country.name)
        .join(', ') || 'Not listed'
    );
  }

  get productionCompanyNames(): string {
    return (
      this.movie?.production_companies
        ?.map((company) => company.name)
        .join(' · ') ?? ''
    );
  }

  get spokenLanguageNames(): string {
    return (
      this.movie?.spoken_languages
        ?.map((language) => language.english_name || language.name)
        .join(' · ') ?? ''
    );
  }

  get cast(): NonNullable<IMovieDetails['credits']>['cast'] {
    return this.movie?.credits?.cast.slice(0, 12) ?? [];
  }

  get directors(): NonNullable<IMovieDetails['credits']>['crew'] {
    return (
      this.movie?.credits?.crew.filter(
        (member) => member.job.toLowerCase() === 'director'
      ) ?? []
    );
  }

  get trailerUrl(): string | null {
    const videos = this.movie?.videos?.results ?? [];
    const youtubeVideos = videos.filter(
      (video) => video.site === 'YouTube' && !!video.key
    );
    const trailer =
      youtubeVideos.find(
        (video) => video.type === 'Trailer' && video.official
      ) ??
      youtubeVideos.find((video) => video.type === 'Trailer') ??
      youtubeVideos.find((video) => video.type === 'Teaser');

    return trailer
      ? `https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}`
      : null;
  }

  get imdbUrl(): string | null {
    const imdbId = this.movie?.external_ids?.imdb_id;
    return imdbId ? `https://www.imdb.com/title/${imdbId}` : null;
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          this.resetMovieState();

          const routeId = params.get('id');
          const movieId = routeId === null ? Number.NaN : Number(routeId);
          if (!Number.isSafeInteger(movieId) || movieId <= 0) {
            return of({ type: 'not-found' } as const);
          }

          return this.tmdbService
            .getMovieDetails(movieId, [
              'credits',
              'videos',
              'keywords',
              'release_dates',
              'external_ids',
            ])
            .pipe(
              switchMap((movie) =>
                this.loadSupplementaryData(movie).pipe(
                  map((supplementary) => ({
                    type: 'movie' as const,
                    movie,
                    supplementary,
                  }))
                )
              ),
              catchError((error: HttpErrorResponse) =>
                of(
                  error.status === 404
                    ? ({ type: 'not-found' } as const)
                    : ({ type: 'error' } as const)
                )
              )
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result: MovieDetailsResult) => {
        this.isLoading = false;

        if (result.type === 'movie') {
          this.movie = result.movie;
          this.similarMovies = result.supplementary.similar.value?.results ?? [];
          this.recommendedMovies =
            result.supplementary.recommendations.value?.results ?? [];
          this.reviews = result.supplementary.reviews.value?.results ?? [];
          this.collection = result.supplementary.collection.value;
          this.sectionErrors = {
            similar: result.supplementary.similar.hasError,
            recommendations: result.supplementary.recommendations.hasError,
            reviews: result.supplementary.reviews.hasError,
            collection: result.supplementary.collection.hasError,
          };
        } else if (result.type === 'not-found') {
          this.isNotFound = true;
        } else {
          this.loadError =
            'Unable to load movie details. Please try again later.';
        }
      });
  }

  profileUrl(path: string | null): string | null {
    return this.imageUrl(path, 'w185');
  }

  formatAmount(amount: number | undefined): string {
    return amount
      ? new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(
          amount
        )
      : 'Not listed';
  }

  private loadSupplementaryData(
    movie: IMovieDetails
  ): Observable<MovieSupplementaryData> {
    return forkJoin({
      similar: this.optionalSection(
        this.tmdbService.getSimilarMovies(movie.id)
      ),
      recommendations: this.optionalSection(
        this.tmdbService.getMovieRecommendations(movie.id)
      ),
      reviews: this.optionalSection(this.tmdbService.getMovieReviews(movie.id)),
      collection: movie.belongs_to_collection
        ? this.optionalSection(
            this.tmdbService.getCollectionDetails(
              movie.belongs_to_collection.id
            )
          )
        : of({ value: null, hasError: false }),
    });
  }

  private optionalSection<T>(
    request: Observable<T>
  ): Observable<OptionalSection<T>> {
    return request.pipe(
      map((value) => ({ value, hasError: false })),
      catchError(() => of({ value: null, hasError: true }))
    );
  }

  private resetMovieState(): void {
    this.movie = null;
    this.similarMovies = [];
    this.recommendedMovies = [];
    this.reviews = [];
    this.collection = null;
    this.isNotFound = false;
    this.loadError = '';
    this.isLoading = true;
    this.sectionErrors = {
      similar: false,
      recommendations: false,
      reviews: false,
      collection: false,
    };
  }

  private imageUrl(
    path: string | null | undefined,
    size: 'w185' | 'w780' | 'w1280'
  ): string | null {
    if (!path) {
      return null;
    }

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    return `https://image.tmdb.org/t/p/${size}${path.startsWith('/') ? '' : '/'}${path}`;
  }
}
