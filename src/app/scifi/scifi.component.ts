import { Component, OnInit } from '@angular/core';
import { STmdbService } from '../s-tmdb.service';
import { IResult } from '../interfaces/movie';
import { MovieCardComponent } from '../movie-card/movie-card.component';

@Component({
  selector: 'app-scifi',
  imports: [MovieCardComponent],
  templateUrl: './scifi.component.html',
  styleUrl: './scifi.component.css',
})
export class ScifiComponent implements OnInit {
  movieList!: IResult[];
  constructor(private _STmdbService: STmdbService) {}
  ngOnInit(): void {
    this._STmdbService.getMovies(878).subscribe((data) => {
      this.movieList = data.results;
    });
  }
}
