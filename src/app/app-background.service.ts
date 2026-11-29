import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AppBackgroundService {
  readonly previousUrl = signal<string | null>(null);
  readonly currentUrl = signal<string | null>(null);
  readonly isTransitioning = signal(false);
  private readonly imageErrorsSubject = new Subject<string>();
  readonly imageErrors$ = this.imageErrorsSubject.asObservable();

  setImages(
    previousUrl: string | null,
    currentUrl: string | null,
    isTransitioning: boolean
  ): void {
    this.previousUrl.set(previousUrl);
    this.currentUrl.set(currentUrl);
    this.isTransitioning.set(isTransitioning);
  }

  reportImageError(url: string): void {
    this.imageErrorsSubject.next(url);
  }
}
