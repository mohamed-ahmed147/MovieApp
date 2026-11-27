export interface IMovieObject {
  dates?: { maximum: string; minimum: string };
  page: number;
  results: IResult[];
  total_pages: number;
  total_results: number;
}

export interface IResult {
  adult: boolean;
  backdrop_path: string | null;
  genre_ids: number[];
  id: number;
  media_type?: 'movie' | 'tv';
  name?: string;
  original_language: string;
  original_title: string;
  overview: string;
  popularity: number;
  poster_path: string | null;
  release_date: string;
  title: string;
  video: boolean;
  vote_average: number;
  vote_count: number;
}

export type DiscoverSortBy =
  | 'original_title.asc'
  | 'original_title.desc'
  | 'popularity.asc'
  | 'popularity.desc'
  | 'revenue.asc'
  | 'revenue.desc'
  | 'primary_release_date.asc'
  | 'primary_release_date.desc'
  | 'title.asc'
  | 'title.desc'
  | 'vote_average.asc'
  | 'vote_average.desc'
  | 'vote_count.asc'
  | 'vote_count.desc';

export interface DiscoverMovieFilters
  extends Record<string, string | number | boolean | undefined> {
  certification?: string;
  'certification.gte'?: string;
  'certification.lte'?: string;
  certification_country?: string;
  include_adult?: boolean;
  include_video?: boolean;
  language?: string;
  page?: number;
  primary_release_year?: number;
  'primary_release_date.gte'?: string;
  'primary_release_date.lte'?: string;
  region?: string;
  'release_date.gte'?: string;
  'release_date.lte'?: string;
  sort_by?: DiscoverSortBy;
  'vote_average.gte'?: number;
  'vote_average.lte'?: number;
  'vote_count.gte'?: number;
  'vote_count.lte'?: number;
  watch_region?: string;
  with_cast?: string;
  with_companies?: string;
  with_crew?: string;
  with_genres?: string;
  with_keywords?: string;
  with_origin_country?: string;
  with_original_language?: string;
  with_people?: string;
  with_release_type?: string;
  'with_runtime.gte'?: number;
  'with_runtime.lte'?: number;
  with_watch_monetization_types?: string;
  with_watch_providers?: string;
  without_companies?: string;
  without_genres?: string;
  without_keywords?: string;
  without_watch_providers?: string;
  year?: number;
}

export interface IMovieDetails {
  adult?: boolean;
  backdrop_path: string | null;
  belongs_to_collection?: IMovieCollectionSummary | null;
  budget?: number;
  genres: IGenre[];
  homepage?: string | null;
  id: number;
  imdb_id?: string | null;
  origin_country?: string[];
  original_language?: string;
  original_title?: string;
  overview: string | null;
  popularity: number;
  poster_path: string | null;
  production_companies?: IProductionCompany[];
  production_countries?: IProductionCountry[];
  release_date: string;
  revenue?: number;
  runtime: number | null;
  spoken_languages?: ISpokenLanguage[];
  status: string;
  tagline: string | null;
  title: string;
  video?: boolean;
  vote_average: number;
  vote_count: number;
  credits?: IMovieCredits;
  videos?: IMovieVideosResponse;
  keywords?: IMovieKeywordsResponse;
  external_ids?: IMovieExternalIds;
  release_dates?: IMovieReleaseDatesResponse;
  alternative_titles?: IMovieAlternativeTitlesResponse;
  images?: IMovieImagesResponse;
  translations?: IMovieTranslationsResponse;
}

export interface IGenre {
  id: number;
  name: string;
}

export interface IGenreListResponse {
  genres: IGenre[];
}

export interface IProductionCompany {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface IProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface ISpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

export interface IMovieCollectionSummary {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

export interface IMovieCredits {
  id: number;
  cast: IMovieCastMember[];
  crew: IMovieCrewMember[];
}

export interface IMovieCastMember {
  id: number;
  name: string;
  original_name: string;
  character: string;
  order: number;
  profile_path: string | null;
  known_for_department: string;
}

export interface IMovieCrewMember {
  id: number;
  name: string;
  original_name: string;
  department: string;
  job: string;
  profile_path: string | null;
}

export interface IMovieVideosResponse {
  id: number;
  results: IMovieVideo[];
}

export interface IMovieVideo {
  id: string;
  key: string;
  name: string;
  official: boolean;
  published_at: string;
  site: string;
  size: number;
  type: string;
  iso_639_1: string;
  iso_3166_1: string;
}

export interface IMovieKeywordsResponse {
  id: number;
  keywords: IKeyword[];
}

export interface IKeyword {
  id: number;
  name: string;
}

export interface IMovieExternalIds {
  id: number;
  imdb_id: string | null;
  wikidata_id: string | null;
  facebook_id: string | null;
  instagram_id: string | null;
  twitter_id: string | null;
}

export interface IMovieReleaseDatesResponse {
  id: number;
  results: IMovieReleaseDateCountry[];
}

export interface IMovieReleaseDateCountry {
  iso_3166_1: string;
  release_dates: IMovieReleaseDate[];
}

export interface IMovieReleaseDate {
  certification: string;
  descriptors: string[];
  iso_639_1: string;
  note: string;
  release_date: string;
  type: number;
}

export interface IMovieAlternativeTitlesResponse {
  id: number;
  titles: Array<{ iso_3166_1: string; title: string; type: string }>;
}

export interface IMovieImagesResponse {
  backdrops: IMovieImage[];
  logos: IMovieImage[];
  posters: IMovieImage[];
}

export interface IMovieImage {
  aspect_ratio: number;
  file_path: string;
  height: number;
  iso_639_1: string | null;
  vote_average: number;
  vote_count: number;
  width: number;
}

export interface IMovieTranslationsResponse {
  id: number;
  translations: Array<{
    data: {
      homepage: string;
      overview: string;
      runtime: number;
      tagline: string;
      title: string;
    };
    english_name: string;
    iso_3166_1: string;
    iso_639_1: string;
    name: string;
  }>;
}

export interface IMovieReviewResponse {
  id: number;
  page: number;
  results: IMovieReview[];
  total_pages: number;
  total_results: number;
}

export interface IMovieReview {
  author: string;
  author_details: {
    name: string;
    username: string;
    avatar_path: string | null;
    rating: number | null;
  };
  content: string;
  created_at: string;
  id: string;
  updated_at: string;
  url: string;
}

export interface IWatchProvider {
  display_priority: number;
  logo_path: string | null;
  provider_id: number;
  provider_name: string;
}

export interface IWatchProviderListResponse {
  results: Array<
    IWatchProvider & {
      display_priorities?: Record<string, number>;
    }
  >;
}

export interface IMovieCollectionDetails {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: IResult[];
}

export interface IPersonSearchResult {
  id: number;
  name: string;
  known_for_department: string;
  profile_path: string | null;
}

export interface IPersonSearchResponse {
  page: number;
  results: IPersonSearchResult[];
  total_pages: number;
  total_results: number;
}

export interface ICompanySearchResult {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface ICompanySearchResponse {
  page: number;
  results: ICompanySearchResult[];
  total_pages: number;
  total_results: number;
}

export interface IKeywordSearchResponse {
  page: number;
  results: IKeyword[];
  total_pages: number;
  total_results: number;
}
