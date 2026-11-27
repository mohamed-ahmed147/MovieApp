import { Component, OnInit } from '@angular/core';
import { IResult } from '../interfaces/movie';
import { STmdbService } from '../s-tmdb.service';
import { MovieCardComponent } from '../movie-card/movie-card.component';

@Component({
  selector: 'app-drama',
  imports: [MovieCardComponent],
  templateUrl: './drama.component.html',
  styleUrl: './drama.component.css',
})
export class DramaComponent implements OnInit {
  movieList!: IResult[];
  constructor(private _STmdbService: STmdbService) {}
  ngOnInit(): void {
    this._STmdbService.getMovies(18).subscribe((data) => {
      this.movieList = data.results;
    });
  }
}
