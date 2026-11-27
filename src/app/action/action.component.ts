import { Component, OnInit } from '@angular/core';
import { STmdbService } from '../s-tmdb.service';
import { IResult } from '../interfaces/movie';
import { MovieCardComponent } from '../movie-card/movie-card.component';

@Component({
  selector: 'app-action',
  imports: [MovieCardComponent],
  templateUrl: './action.component.html',
  styleUrl: './action.component.css',
})
export class ActionComponent implements OnInit {
  movieList!: IResult[];
  constructor(private _STmdbService: STmdbService) {}
  ngOnInit(): void {
    this._STmdbService.getMovies(28).subscribe((data) => {
      this.movieList = data.results;
    });
  }
}
