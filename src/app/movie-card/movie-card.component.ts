import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IResult } from '../interfaces/movie';

@Component({
  selector: 'app-movie-card',
  imports: [RouterLink],
  templateUrl: './movie-card.component.html',
  styleUrl: './movie-card.component.css'
})
export class MovieCardComponent {
  readonly movieId = input.required<number>();
  readonly movie = input<IResult | null>(null);

  posterUrl(path: string | null): string | null {
    if (!path) {
      return null;
    }

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    return `https://image.tmdb.org/t/p/w500${path.startsWith('/') ? '' : '/'}${path}`;
  }
}
