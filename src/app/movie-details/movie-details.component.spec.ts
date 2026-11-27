import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { MovieDetailsComponent } from './movie-details.component';

describe('MovieDetailsComponent', () => {
  let fixture: ComponentFixture<MovieDetailsComponent>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieDetailsComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ id: '1726' })),
          },
        },
      ],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MovieDetailsComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('loads and displays details for the ID in the route', () => {
    const request = httpTestingController.expectOne(
      (request) =>
        request.method === 'GET' &&
        request.urlWithParams.startsWith(
          'https://api.themoviedb.org/3/movie/1726?'
        )
    );
    expect(fixture.nativeElement.textContent).toContain(
      'Loading movie details...'
    );

    request.flush({
      id: 1726,
      title: 'Iron Man',
      overview: 'A technology-driven superhero story.',
      poster_path: '/iron-man.jpg',
      backdrop_path: '/iron-man-backdrop.jpg',
      release_date: '2008-04-30',
      genres: [{ id: 28, name: 'Action' }],
      runtime: 126,
      popularity: 82.4,
      status: 'Released',
      tagline: 'Heroes are made.',
      vote_average: 7.6,
      vote_count: 1000,
      original_title: 'Iron Man',
      original_language: 'en',
      budget: 140000000,
      revenue: 585000000,
      production_countries: [{ iso_3166_1: 'US', name: 'United States' }],
      production_companies: [
        {
          id: 1,
          logo_path: null,
          name: 'Marvel Studios',
          origin_country: 'US',
        },
      ],
      credits: {
        id: 1726,
        cast: [
          {
            id: 1,
            name: 'Robert Downey Jr.',
            original_name: 'Robert Downey Jr.',
            character: 'Tony Stark',
            order: 0,
            profile_path: null,
            known_for_department: 'Acting',
          },
        ],
        crew: [],
      },
      videos: {
        id: 1726,
        results: [
          {
            id: 'trailer-1',
            key: 'example-trailer',
            name: 'Official Trailer',
            official: true,
            published_at: '2008-01-01T00:00:00.000Z',
            site: 'YouTube',
            size: 1080,
            type: 'Trailer',
            iso_639_1: 'en',
            iso_3166_1: 'US',
          },
        ],
      },
      keywords: { id: 1726, keywords: [{ id: 1, name: 'superhero' }] },
      external_ids: {
        id: 1726,
        imdb_id: 'tt0371746',
        wikidata_id: null,
        facebook_id: null,
        instagram_id: null,
        twitter_id: null,
      },
    });
    flushSupplementaryRequests(httpTestingController);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1').textContent).toContain(
      'Iron Man'
    );
    expect(fixture.nativeElement.textContent).toContain('Action');
    expect(fixture.nativeElement.textContent).toContain('126 min');
    expect(
      fixture.nativeElement.querySelector('.detail-poster').getAttribute('src')
    ).toBe('https://image.tmdb.org/t/p/w780/iron-man.jpg');
    expect(fixture.nativeElement.textContent).toContain('Robert Downey Jr.');
    expect(fixture.nativeElement.textContent).toContain('Marvel Studios');
    expect(fixture.nativeElement.textContent).toContain('140,000,000');
    expect(
      fixture.nativeElement.querySelector('.trailer-link').getAttribute('href')
    ).toBe('https://www.youtube.com/watch?v=example-trailer');
    expect(fixture.nativeElement.querySelector('.keyword-list').textContent).toContain(
      'superhero'
    );
  });

  it('shows a not-found state for a missing movie', () => {
    httpTestingController
      .expectOne((request) =>
        request.urlWithParams.startsWith(
          'https://api.themoviedb.org/3/movie/1726?'
        )
      )
      .flush(
        { status_code: 34, status_message: 'The resource was not found.' },
        { status: 404, statusText: 'Not Found' }
      );
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Movie not found');
  });

  it('shows an error state when the details request fails', () => {
    httpTestingController
      .expectOne((request) =>
        request.urlWithParams.startsWith(
          'https://api.themoviedb.org/3/movie/1726?'
        )
      )
      .flush('Service unavailable', {
        status: 503,
        statusText: 'Service Unavailable',
      });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Unable to load movie details'
    );
  });
});

function flushSupplementaryRequests(
  controller: HttpTestingController
): void {
  controller
    .expectOne((request) =>
      request.urlWithParams.startsWith(
        'https://api.themoviedb.org/3/movie/1726/similar?'
      )
    )
    .flush({ page: 1, results: [], total_pages: 1, total_results: 0 });
  controller
    .expectOne((request) =>
      request.urlWithParams.startsWith(
        'https://api.themoviedb.org/3/movie/1726/recommendations?'
      )
    )
    .flush({ page: 1, results: [], total_pages: 1, total_results: 0 });
  controller
    .expectOne((request) =>
      request.urlWithParams.startsWith(
        'https://api.themoviedb.org/3/movie/1726/reviews?'
      )
    )
    .flush({ id: 1726, page: 1, results: [], total_pages: 1, total_results: 0 });
}
