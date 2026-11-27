import { Component, OnInit } from '@angular/core';
import { IResult } from '../interfaces/movie';
import { STmdbService } from '../s-tmdb.service';
import { MovieCardComponent } from '../movie-card/movie-card.component';

@Component({
  selector: 'app-adventure',
  imports: [MovieCardComponent],
  templateUrl: './adventure.component.html',
  styleUrl: './adventure.component.css',
})
export class AdventureComponent implements OnInit {
  movieList!: IResult[];
  constructor(private _STmdbService: STmdbService) {}
  ngOnInit(): void {
    this._STmdbService.getMovies(12).subscribe((data) => {
      this.movieList = data.results;
    });
  }
}
