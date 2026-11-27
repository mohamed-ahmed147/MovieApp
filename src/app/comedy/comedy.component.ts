import { Component, OnInit } from '@angular/core';
import { IResult } from '../interfaces/movie';
import { STmdbService } from '../s-tmdb.service';
import { MovieCardComponent } from '../movie-card/movie-card.component';

@Component({
  selector: 'app-comedy',
  imports: [MovieCardComponent],
  templateUrl: './comedy.component.html',
  styleUrl: './comedy.component.css',
})
export class ComedyComponent implements OnInit {
  movieList!: IResult[];
  constructor(private _STmdbService: STmdbService) {}
  ngOnInit(): void {
    this._STmdbService.getMovies(35).subscribe((data) => {
      this.movieList = data.results;
    });
  }
}
