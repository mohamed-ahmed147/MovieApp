import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  DestroyRef,
  NgZone,
  OnInit,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, interval, Observable, of, Subject, timer } from 'rxjs';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  switchMap,
} from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  DiscoverMovieFilters,
  DiscoverSortBy,
  ICompanySearchResult,
  IGenre,
  IKeyword,
  IMovieObject,
  IPersonSearchResult,
  IResult,
  IWatchProvider,
} from '../interfaces/movie';
import { MovieCardComponent } from '../movie-card/movie-card.component';
import { STmdbService } from '../s-tmdb.service';
import { AppBackgroundService } from '../app-background.service';

type FeedKey = 'trending' | 'popular' | 'nowPlaying' | 'upcoming' | 'topRated';
type PersonFilterMode = 'with_people' | 'with_cast' | 'with_crew';
type LookupOutcome<T> = { results: T[] } | null;

interface HomeFeed {
  key: FeedKey;
  title: string;
  movies: IResult[];
  isLoading: boolean;
  error: string;
}

interface FilterFormState {
  sortBy: DiscoverSortBy;
  language: string;
  releaseRegion: string;
  releaseDateMode: 'primary' | 'all';
  releaseYear: number | null;
  primaryReleaseYear: number | null;
  releaseDateFrom: string;
  releaseDateTo: string;
  minimumRating: number | null;
  maximumRating: number | null;
  minimumVotes: number | null;
  maximumVotes: number | null;
  minimumRuntime: number | null;
  maximumRuntime: number | null;
  originalLanguage: string;
  originCountry: string;
  certificationCountry: string;
  certification: string;
  minimumCertification: string;
  maximumCertification: string;
  watchRegion: string;
  includeAdult: boolean;
  includeVideo: boolean;
  personMode: PersonFilterMode;
  companyMode: 'with_companies' | 'without_companies';
  keywordMode: 'with_keywords' | 'without_keywords';
  providerMode: 'with_watch_providers' | 'without_watch_providers';
}

interface SearchRequest {
  query: string;
  page: number;
  append: boolean;
}

interface DiscoverRequest {
  filters: DiscoverMovieFilters;
  page: number;
  append: boolean;
}

@Component({
  selector: 'app-home',
  imports: [FormsModule, MovieCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly searchRequests = new Subject<SearchRequest>();
  private readonly discoverRequests = new Subject<DiscoverRequest>();
  private readonly personLookupRequests = new Subject<string>();
  private readonly companyLookupRequests = new Subject<string>();
  private readonly keywordLookupRequests = new Subject<string>();
  private readonly providerRegionRequests = new Subject<string>();
  private readonly genreIds = [28, 35, 27, 18, 878, 12, 16];
  private heroBackdropCandidates: string[] = [];
  private heroBackdropSource: 'feeds' | 'catalog' | null = null;
  private currentBackdropIndex = 0;
  private backdropRotationPending = false;
  private isBackdropRotating = false;
  private readonly feedRequests = (region: string) => ({
    trending: this.tmdbService.getTrending('week'),
    popular: this.tmdbService.getPopularMovies(),
    nowPlaying: this.tmdbService.getNowPlayingMovies(1, region),
    upcoming: this.tmdbService.getUpcomingMovies(1, region),
    topRated: this.tmdbService.getTopRatedMovies(),
  });

  readonly sortOptions: Array<{ value: DiscoverSortBy; label: string }> = [
    { value: 'popularity.desc', label: 'Popularity: high to low' },
    { value: 'popularity.asc', label: 'Popularity: low to high' },
    { value: 'vote_average.desc', label: 'Rating: high to low' },
    { value: 'vote_average.asc', label: 'Rating: low to high' },
    { value: 'vote_count.desc', label: 'Vote count: high to low' },
    { value: 'vote_count.asc', label: 'Vote count: low to high' },
    { value: 'primary_release_date.desc', label: 'Release date: newest first' },
    { value: 'primary_release_date.asc', label: 'Release date: oldest first' },
    { value: 'title.asc', label: 'Title: A to Z' },
    { value: 'title.desc', label: 'Title: Z to A' },
    { value: 'original_title.asc', label: 'Original title: A to Z' },
    { value: 'original_title.desc', label: 'Original title: Z to A' },
    { value: 'revenue.desc', label: 'Revenue: high to low' },
    { value: 'revenue.asc', label: 'Revenue: low to high' },
  ];

  readonly countries = [
    { code: 'US', name: 'United States' },
    { code: 'CA', name: 'Canada' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'AU', name: 'Australia' },
    { code: 'NZ', name: 'New Zealand' },
    { code: 'DE', name: 'Germany' },
    { code: 'FR', name: 'France' },
    { code: 'ES', name: 'Spain' },
    { code: 'IT', name: 'Italy' },
    { code: 'IN', name: 'India' },
    { code: 'JP', name: 'Japan' },
    { code: 'KR', name: 'South Korea' },
    { code: 'BR', name: 'Brazil' },
    { code: 'MX', name: 'Mexico' },
  ];

  readonly languages = [
    { code: 'en', name: 'English' },
    { code: 'ar', name: 'Arabic' },
    { code: 'de', name: 'German' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'hi', name: 'Hindi' },
    { code: 'it', name: 'Italian' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'zh', name: 'Chinese' },
  ];

  readonly releaseTypes = [
    { id: '1', name: 'Premiere' },
    { id: '2', name: 'Theatrical (limited)' },
    { id: '3', name: 'Theatrical' },
    { id: '4', name: 'Digital' },
    { id: '5', name: 'Physical' },
    { id: '6', name: 'TV' },
  ];

  readonly monetizationTypes = [
    { value: 'flatrate', label: 'Subscription' },
    { value: 'free', label: 'Free' },
    { value: 'ads', label: 'With ads' },
    { value: 'rent', label: 'Rent' },
    { value: 'buy', label: 'Buy' },
  ];

  filterForm: FilterFormState = this.defaultFilterForm();
  movies: IResult[] = [];
  searchResults: IResult[] = [];
  discoverResults: IResult[] = [];
  searchTerm = '';
  searchError = '';
  discoverError = '';
  filterError = '';
  lookupError = '';
  isLoading = true;
  loadError = '';
  searchLoading = false;
  discoverLoading = false;
  searchPage = 0;
  searchTotalPages = 0;
  discoverPage = 0;
  discoverTotalPages = 0;
  discoverTotalResults = 0;
  activeDiscoverFilters: DiscoverMovieFilters | null = null;
  currentBackdropUrl: string | null = null;
  previousBackdropUrl: string | null = null;
  preloadedBackdropUrl: string | null = null;
  isBackdropTransitioning = false;
  genres: IGenre[] = [];
  selectedGenreIds: string[] = [];
  excludedGenreIds: string[] = [];
  selectedReleaseTypes: string[] = [];
  selectedMonetizationTypes: string[] = [];
  personQuery = '';
  personSuggestions: IPersonSearchResult[] = [];
  selectedPersonId: number | null = null;
  companyQuery = '';
  companySuggestions: ICompanySearchResult[] = [];
  selectedCompanyId: number | null = null;
  keywordQuery = '';
  keywordSuggestions: IKeyword[] = [];
  selectedKeywordId: number | null = null;
  providerOptions: IWatchProvider[] = [];
  selectedProviderIds: string[] = [];
  providerLoading = false;
  feeds: HomeFeed[] = [
    { key: 'trending', title: 'Trending this week', movies: [], isLoading: true, error: '' },
    { key: 'popular', title: 'Popular movies', movies: [], isLoading: true, error: '' },
    { key: 'nowPlaying', title: 'Now playing', movies: [], isLoading: true, error: '' },
    { key: 'upcoming', title: 'Coming soon', movies: [], isLoading: true, error: '' },
    { key: 'topRated', title: 'Top rated', movies: [], isLoading: true, error: '' },
  ];
  constructor(
    private readonly tmdbService: STmdbService,
    private readonly appBackground: AppBackgroundService
  ) {}

  ngOnInit(): void {
    this.appBackground.imageErrors$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((url) => this.onBackdropImageError(url));
    this.loadCatalog();
    this.loadGenres();
    this.loadHomeFeeds();
    this.connectMovieSearch();
    this.connectDiscoverRequests();
    this.connectEntityLookups();
    this.connectProviderRegionRequests();
    this.loadProviderOptions(this.filterForm.watchRegion);

    if (isPlatformBrowser(this.platformId)) {
      this.ngZone.runOutsideAngular(() => {
        interval(30000)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() =>
            this.ngZone.run(() => this.rotateHeroBackdrop())
          );
      });
    }
  }

  scrollFeed(carousel: HTMLElement, direction: -1 | 1): void {
    carousel.scrollBy({
      left: carousel.clientWidth * direction,
      behavior: 'smooth',
    });
  }

  get visibleMovies(): IResult[] {
    if (this.searchTerm.trim()) {
      return this.searchResults;
    }

    return this.activeDiscoverFilters ? this.discoverResults : this.movies;
  }

  get isSearching(): boolean {
    return this.searchTerm.trim().length > 0;
  }

  get showNoResults(): boolean {
    return (
      !this.searchLoading &&
      !this.discoverLoading &&
      !this.searchError &&
      this.visibleMovies.length === 0 &&
      (this.isSearching || this.activeDiscoverFilters !== null)
    );
  }

  get activeFilterCount(): number {
    if (!this.activeDiscoverFilters) {
      return 0;
    }

    return Object.entries(this.activeDiscoverFilters).filter(
      ([key, value]) =>
        !['page', 'sort_by', 'language', 'include_adult', 'include_video'].includes(
          key
        ) &&
        (typeof value === 'boolean' ? value : value !== undefined)
    ).length;
  }

  get canLoadMore(): boolean {
    if (this.isSearching) {
      return this.searchPage < this.searchTotalPages && !this.searchLoading;
    }

    return (
      this.activeDiscoverFilters !== null &&
      this.discoverPage < this.discoverTotalPages &&
      !this.discoverLoading
    );
  }

  get nextBackdropUrl(): string | null {
    if (this.heroBackdropCandidates.length < 2) {
      return null;
    }

    return this.heroBackdropCandidates[
      (this.currentBackdropIndex + 1) % this.heroBackdropCandidates.length
    ];
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
    const query = value.trim();
    this.searchError = '';

    if (!query) {
      this.searchResults = [];
      this.searchPage = 0;
      this.searchTotalPages = 0;
      this.searchLoading = false;
      return;
    }

    this.searchResults = [];
    this.searchPage = 0;
    this.searchTotalPages = 0;
    this.searchLoading = true;
    this.searchRequests.next({ query, page: 1, append: false });
  }

  loadMore(): void {
    if (!this.canLoadMore) {
      return;
    }

    if (this.isSearching) {
      this.searchLoading = true;
      this.searchRequests.next({
        query: this.searchTerm.trim(),
        page: this.searchPage + 1,
        append: true,
      });
      return;
    }

    if (this.activeDiscoverFilters) {
      const page = this.discoverPage + 1;
      this.discoverLoading = true;
      this.discoverRequests.next({
        filters: { ...this.activeDiscoverFilters, page },
        page,
        append: true,
      });
    }
  }

  applyFilters(): void {
    this.filterError = this.validateFilters();
    if (this.filterError) {
      return;
    }

    const filters = this.buildDiscoverFilters();
    this.activeDiscoverFilters = filters;
    this.discoverResults = [];
    this.discoverPage = 0;
    this.discoverTotalPages = 0;
    this.discoverTotalResults = 0;
    this.discoverError = '';
    this.discoverLoading = true;
    this.discoverRequests.next({ filters, page: 1, append: false });
  }

  resetFilters(): void {
    this.filterForm = this.defaultFilterForm();
    this.selectedGenreIds = [];
    this.excludedGenreIds = [];
    this.selectedReleaseTypes = [];
    this.selectedMonetizationTypes = [];
    this.personQuery = '';
    this.personSuggestions = [];
    this.selectedPersonId = null;
    this.companyQuery = '';
    this.companySuggestions = [];
    this.selectedCompanyId = null;
    this.keywordQuery = '';
    this.keywordSuggestions = [];
    this.selectedKeywordId = null;
    this.selectedProviderIds = [];
    this.activeDiscoverFilters = null;
    this.discoverResults = [];
    this.discoverPage = 0;
    this.discoverTotalPages = 0;
    this.discoverTotalResults = 0;
    this.discoverError = '';
    this.filterError = '';
    this.loadProviderOptions(this.filterForm.watchRegion);
  }

  onGenreSelection(values: string[], excluded = false): void {
    if (excluded) {
      this.excludedGenreIds = values;
    } else {
      this.selectedGenreIds = values;
    }
  }

  onReleaseTypeSelection(values: string[]): void {
    this.selectedReleaseTypes = values;
  }

  onMonetizationSelection(values: string[]): void {
    this.selectedMonetizationTypes = values;
  }

  onProviderSelection(values: string[]): void {
    this.selectedProviderIds = values;
  }

  onWatchRegionChange(region: string): void {
    this.filterForm.watchRegion = region;
    this.selectedProviderIds = [];
    this.loadProviderOptions(region);
  }

  onPersonQuery(value: string): void {
    this.personQuery = value;
    this.selectedPersonId = null;
    this.lookupError = '';
    this.personLookupRequests.next(value.trim());
  }

  onCompanyQuery(value: string): void {
    this.companyQuery = value;
    this.selectedCompanyId = null;
    this.lookupError = '';
    this.companyLookupRequests.next(value.trim());
  }

  onKeywordQuery(value: string): void {
    this.keywordQuery = value;
    this.selectedKeywordId = null;
    this.lookupError = '';
    this.keywordLookupRequests.next(value.trim());
  }

  selectPerson(value: string): void {
    this.selectedPersonId = value ? Number(value) : null;
  }

  selectCompany(value: string): void {
    this.selectedCompanyId = value ? Number(value) : null;
  }

  selectKeyword(value: string): void {
    this.selectedKeywordId = value ? Number(value) : null;
  }

  onBackdropPreloaded(url: string): void {
    if (url !== this.nextBackdropUrl) {
      return;
    }

    this.preloadedBackdropUrl = url;
    if (this.backdropRotationPending) {
      this.rotateHeroBackdrop();
    }
  }

  onBackdropImageError(url: string): void {
    const failedIndex = this.heroBackdropCandidates.indexOf(url);
    if (failedIndex < 0) {
      return;
    }

    this.heroBackdropCandidates = this.heroBackdropCandidates.filter(
      (candidate) => candidate !== url
    );

    if (this.currentBackdropUrl === url) {
      this.currentBackdropIndex =
        this.heroBackdropCandidates.length > failedIndex ? failedIndex : 0;
      this.currentBackdropUrl =
        this.heroBackdropCandidates[this.currentBackdropIndex] ?? null;
      this.previousBackdropUrl = null;
      this.isBackdropTransitioning = false;
      this.isBackdropRotating = false;
      this.backdropRotationPending = false;
    } else if (failedIndex < this.currentBackdropIndex) {
      this.currentBackdropIndex -= 1;
    }

    if (this.previousBackdropUrl === url) {
      this.previousBackdropUrl = null;
    }
    if (this.preloadedBackdropUrl === url) {
      this.preloadedBackdropUrl = null;
    }
    this.syncAppBackground();
  }

  private loadCatalog(): void {
    forkJoin(
      this.genreIds.map((genreId) => this.tmdbService.getMovies(genreId, 1))
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (responses) => {
          const moviesByGenre = responses.map((response) =>
            response.results.map((movie) => this.normalizeMovie(movie))
          );
          this.movies = this.interleaveUniqueMovies(moviesByGenre);
          this.setHeroBackdropCandidates(this.movies, 'catalog');
          this.isLoading = false;
        },
        error: () => {
          this.loadError = 'Unable to load the movie catalog. Please try again.';
          this.isLoading = false;
        },
      });
  }

  private loadGenres(): void {
    this.tmdbService
      .getGenres()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.genres = response.genres;
        },
        error: () => {
          this.lookupError = 'Genre names could not be loaded.';
        },
      });
  }

  private loadHomeFeeds(): void {
    const requestMap = this.feedRequests(this.filterForm.watchRegion);
    const feedKeys: FeedKey[] = [
      'trending',
      'popular',
      'nowPlaying',
      'upcoming',
      'topRated',
    ];
    const requests = Object.fromEntries(
      feedKeys.map((key) => [key, this.feedResult(requestMap[key])])
    ) as Record<
      FeedKey,
      Observable<{ response: IMovieObject | null; error: boolean }>
    >;

    forkJoin(requests)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((responses) => {
        this.setHeroBackdropCandidates(
          [
            ...(responses.trending.response?.results ?? []),
            ...(responses.popular.response?.results ?? []),
          ],
          'feeds'
        );

        const alreadyShown = new Set<number>();
        this.feeds = this.feeds.map((feed) => {
          const result = responses[feed.key];
          const uniqueMovies = (result.response?.results ?? [])
            .filter((movie) => {
              if (alreadyShown.has(movie.id)) {
                return false;
              }
              alreadyShown.add(movie.id);
              return true;
            })
            .slice(0, 8)
            .map((movie) => this.normalizeMovie(movie));

          return {
            ...feed,
            movies: uniqueMovies,
            isLoading: false,
            error: result.error
              ? 'This movie list could not be loaded.'
              : '',
          };
        });
      });
  }

  private setHeroBackdropCandidates(
    movies: IResult[],
    source: 'feeds' | 'catalog'
  ): void {
    if (source === 'catalog' && this.heroBackdropSource === 'feeds') {
      return;
    }

    const candidates = [
      ...new Set(
        movies
          .map((movie) => this.backdropImageUrl(movie.backdrop_path))
          .filter((url): url is string => !!url)
      ),
    ].slice(0, 12);

    if (!candidates.length) {
      return;
    }

    this.heroBackdropCandidates = candidates;
    this.heroBackdropSource = source;
    this.currentBackdropIndex = 0;
    this.currentBackdropUrl = candidates[0];
    this.previousBackdropUrl = null;
    this.preloadedBackdropUrl = null;
    this.isBackdropTransitioning = false;
    this.backdropRotationPending = false;
    this.syncAppBackground();
  }

  private backdropImageUrl(path: string | null): string | null {
    if (!path) {
      return null;
    }
    if (/^https?:\/\//i.test(path)) {
      return path;
    }
    return `https://image.tmdb.org/t/p/w1280${path.startsWith('/') ? '' : '/'}${path}`;
  }

  private rotateHeroBackdrop(): void {
    const nextUrl = this.nextBackdropUrl;
    if (!nextUrl || this.isBackdropRotating || nextUrl === this.currentBackdropUrl) {
      return;
    }
    if (this.preloadedBackdropUrl !== nextUrl) {
      this.backdropRotationPending = true;
      return;
    }

    this.backdropRotationPending = false;
    this.isBackdropRotating = true;
    this.previousBackdropUrl = this.currentBackdropUrl;
    this.currentBackdropUrl = nextUrl;
    this.currentBackdropIndex =
      (this.currentBackdropIndex + 1) % this.heroBackdropCandidates.length;
    this.preloadedBackdropUrl = null;
    this.isBackdropTransitioning = false;
    this.syncAppBackground();

    timer(20)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.isBackdropTransitioning = true;
        this.syncAppBackground();
        timer(1200)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => {
            this.previousBackdropUrl = null;
            this.isBackdropTransitioning = false;
            this.isBackdropRotating = false;
            this.syncAppBackground();
          });
      });
  }

  private syncAppBackground(): void {
    this.appBackground.setImages(
      this.previousBackdropUrl,
      this.currentBackdropUrl,
      this.isBackdropTransitioning
    );
  }

  private feedResult(
    request: Observable<IMovieObject>
  ): Observable<{ response: IMovieObject | null; error: boolean }> {
    return request.pipe(
      map((response) => ({ response, error: false })),
      catchError(() => of({ response: null, error: true }))
    );
  }

  private connectMovieSearch(): void {
    this.searchRequests
      .pipe(
        debounceTime(300),
        switchMap((request) =>
          this.tmdbService.searchMovies(request.query, request.page).pipe(
            map((response) => ({ request, response })),
            catchError(() => of({ request, error: true as const }))
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        if (result.request.query !== this.searchTerm.trim()) {
          return;
        }

        if ('error' in result) {
          this.searchError = 'Movie search is temporarily unavailable.';
          this.searchLoading = false;
          return;
        }

        this.searchError = '';
        this.searchResults = result.request.append
          ? this.mergeUniqueMovies(this.searchResults, result.response.results)
          : result.response.results.map((movie) => this.normalizeMovie(movie));
        this.searchPage = result.response.page;
        this.searchTotalPages = result.response.total_pages;
        this.searchLoading = false;
      });
  }

  private connectDiscoverRequests(): void {
    this.discoverRequests
      .pipe(
        switchMap((request) =>
          this.tmdbService.discoverMovies(request.filters).pipe(
            map((response) => ({ request, response })),
            catchError(() => of({ request, error: true as const }))
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        if ('error' in result) {
          this.discoverError =
            'The selected discovery filters could not be loaded.';
          this.discoverLoading = false;
          return;
        }

        this.discoverError = '';
        this.discoverResults = result.request.append
          ? this.mergeUniqueMovies(
              this.discoverResults,
              result.response.results
            )
          : result.response.results.map((movie) => this.normalizeMovie(movie));
        this.discoverPage = result.response.page;
        this.discoverTotalPages = result.response.total_pages;
        this.discoverTotalResults = result.response.total_results;
        this.discoverLoading = false;
      });
  }

  private connectEntityLookups(): void {
    this.personLookupRequests
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((query) =>
          query.length < 2
            ? of<LookupOutcome<IPersonSearchResult>>(null)
            : this.tmdbService.searchPeople(query).pipe(
                catchError(() => {
                  this.lookupError = 'Some filter suggestions are unavailable.';
                  return of<LookupOutcome<IPersonSearchResult>>(null);
                })
              )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response) => {
        this.personSuggestions = response?.results ?? [];
      });

    this.companyLookupRequests
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((query) =>
          query.length < 2
            ? of<LookupOutcome<ICompanySearchResult>>(null)
            : this.tmdbService.searchCompanies(query).pipe(
                catchError(() => {
                  this.lookupError = 'Some filter suggestions are unavailable.';
                  return of<LookupOutcome<ICompanySearchResult>>(null);
                })
              )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response) => {
        this.companySuggestions = response?.results ?? [];
      });

    this.keywordLookupRequests
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((query) =>
          query.length < 2
            ? of<LookupOutcome<IKeyword>>(null)
            : this.tmdbService.searchKeywords(query).pipe(
                catchError(() => {
                  this.lookupError = 'Some filter suggestions are unavailable.';
                  return of<LookupOutcome<IKeyword>>(null);
                })
              )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response) => {
        this.keywordSuggestions = response?.results ?? [];
      });
  }

  private loadProviderOptions(region: string): void {
    this.providerLoading = true;
    this.lookupError = '';
    this.providerRegionRequests.next(region);
  }

  private connectProviderRegionRequests(): void {
    this.providerRegionRequests
      .pipe(
        switchMap((region) =>
          this.tmdbService.getMovieWatchProviderList(region).pipe(
            map((response) => ({ region, response, hasError: false as const })),
            catchError(() =>
              of({ region, response: null, hasError: true as const })
            )
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        if (result.region !== this.filterForm.watchRegion) {
          return;
        }

        if (result.hasError) {
          this.providerOptions = [];
          this.lookupError = 'Streaming provider filters could not be loaded.';
        } else {
          this.providerOptions = result.response.results;
        }
        this.providerLoading = false;
      });
  }

  private buildDiscoverFilters(): DiscoverMovieFilters {
    const filters: DiscoverMovieFilters = {
      page: 1,
      sort_by: this.filterForm.sortBy,
      language: this.filterForm.language,
      include_adult: this.filterForm.includeAdult,
      include_video: this.filterForm.includeVideo,
      region: this.filterForm.releaseRegion || undefined,
      year: this.filterForm.releaseYear ?? undefined,
      primary_release_year:
        this.filterForm.primaryReleaseYear ?? undefined,
      'vote_average.gte': this.filterForm.minimumRating ?? undefined,
      'vote_average.lte': this.filterForm.maximumRating ?? undefined,
      'vote_count.gte': this.filterForm.minimumVotes ?? undefined,
      'vote_count.lte': this.filterForm.maximumVotes ?? undefined,
      'with_runtime.gte': this.filterForm.minimumRuntime ?? undefined,
      'with_runtime.lte': this.filterForm.maximumRuntime ?? undefined,
      with_original_language: this.filterForm.originalLanguage || undefined,
      with_origin_country: this.filterForm.originCountry || undefined,
      certification_country:
        this.filterForm.certification || this.filterForm.minimumCertification || this.filterForm.maximumCertification
          ? this.filterForm.certificationCountry
          : undefined,
      certification: this.filterForm.certification || undefined,
      'certification.gte': this.filterForm.minimumCertification || undefined,
      'certification.lte': this.filterForm.maximumCertification || undefined,
      watch_region:
        this.selectedProviderIds.length ||
        this.selectedMonetizationTypes.length
          ? this.filterForm.watchRegion
          : undefined,
      with_release_type: this.selectedReleaseTypes.length
        ? this.selectedReleaseTypes.join('|')
        : undefined,
      with_watch_monetization_types: this.selectedMonetizationTypes.length
        ? this.selectedMonetizationTypes.join('|')
        : undefined,
    };

    const datePrefix =
      this.filterForm.releaseDateMode === 'primary'
        ? 'primary_release_date'
        : 'release_date';
    const startDate = this.filterForm.releaseDateFrom;
    const endDate = this.filterForm.releaseDateTo;
    if (startDate) {
      filters[`${datePrefix}.gte`] = startDate;
    }
    if (endDate) {
      filters[`${datePrefix}.lte`] = endDate;
    }

    if (this.selectedGenreIds.length) {
      filters.with_genres = this.selectedGenreIds.join('|');
    }
    if (this.excludedGenreIds.length) {
      filters.without_genres = this.excludedGenreIds.join('|');
    }
    if (this.selectedPersonId) {
      filters[this.filterForm.personMode] = String(this.selectedPersonId);
    }
    if (this.selectedCompanyId) {
      filters[this.filterForm.companyMode] = String(this.selectedCompanyId);
    }
    if (this.selectedKeywordId) {
      filters[this.filterForm.keywordMode] = String(this.selectedKeywordId);
    }
    if (this.selectedProviderIds.length) {
      filters[this.filterForm.providerMode] = this.selectedProviderIds.join('|');
    }

    return filters;
  }

  private validateFilters(): string {
    if (
      this.filterForm.minimumRating !== null &&
      this.filterForm.maximumRating !== null &&
      this.filterForm.minimumRating > this.filterForm.maximumRating
    ) {
      return 'Minimum rating must not exceed maximum rating.';
    }
    if (
      this.filterForm.minimumVotes !== null &&
      this.filterForm.maximumVotes !== null &&
      this.filterForm.minimumVotes > this.filterForm.maximumVotes
    ) {
      return 'Minimum vote count must not exceed maximum vote count.';
    }
    if (
      this.filterForm.minimumRuntime !== null &&
      this.filterForm.maximumRuntime !== null &&
      this.filterForm.minimumRuntime > this.filterForm.maximumRuntime
    ) {
      return 'Minimum runtime must not exceed maximum runtime.';
    }
    if (
      this.filterForm.releaseDateFrom &&
      this.filterForm.releaseDateTo &&
      this.filterForm.releaseDateFrom > this.filterForm.releaseDateTo
    ) {
      return 'The start date must be before the end date.';
    }
    if (
      (this.filterForm.certification ||
        this.filterForm.minimumCertification ||
        this.filterForm.maximumCertification) &&
      !this.filterForm.certificationCountry
    ) {
      return 'Choose a country for certification filters.';
    }
    return '';
  }

  private defaultFilterForm(): FilterFormState {
    return {
      sortBy: 'popularity.desc',
      language: 'en-US',
      releaseRegion: '',
      releaseDateMode: 'primary',
      releaseYear: null,
      primaryReleaseYear: null,
      releaseDateFrom: '',
      releaseDateTo: '',
      minimumRating: null,
      maximumRating: null,
      minimumVotes: null,
      maximumVotes: null,
      minimumRuntime: null,
      maximumRuntime: null,
      originalLanguage: '',
      originCountry: '',
      certificationCountry: '',
      certification: '',
      minimumCertification: '',
      maximumCertification: '',
      watchRegion: 'US',
      includeAdult: false,
      includeVideo: false,
      personMode: 'with_people',
      companyMode: 'with_companies',
      keywordMode: 'with_keywords',
      providerMode: 'with_watch_providers',
    };
  }

  private normalizeMovie(movie: IResult): IResult {
    return {
      ...movie,
      poster_path: this.posterUrl(movie.poster_path),
      vote_average: Number(movie.vote_average.toFixed(1)),
    };
  }

  private posterUrl(path: string | null): string | null {
    if (!path) {
      return null;
    }
    if (/^https?:\/\//i.test(path)) {
      return path;
    }
    return `https://image.tmdb.org/t/p/w500${path.startsWith('/') ? '' : '/'}${path}`;
  }

  private interleaveUniqueMovies(movieLists: IResult[][]): IResult[] {
    const uniqueIds = new Set<number>();
    const movies: IResult[] = [];
    const longestList = Math.max(0, ...movieLists.map((list) => list.length));

    for (let index = 0; index < longestList; index += 1) {
      for (const list of movieLists) {
        const movie = list[index];
        if (movie && !uniqueIds.has(movie.id)) {
          uniqueIds.add(movie.id);
          movies.push(movie);
        }
      }
    }
    return movies;
  }

  private mergeUniqueMovies(current: IResult[], incoming: IResult[]): IResult[] {
    const existingIds = new Set(current.map((movie) => movie.id));
    return [
      ...current,
      ...incoming
        .filter((movie) => !existingIds.has(movie.id))
        .map((movie) => this.normalizeMovie(movie)),
    ];
  }
}
