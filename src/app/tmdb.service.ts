import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TMDBService {
  constructor() {
    const apiKey = '12750ec3e9ba2e3e62363d9b46fc42b8';
    const baseURL = 'https://api.themoviedb.org/3';
  }
}
