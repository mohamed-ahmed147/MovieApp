import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export type AppTheme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'movieapp-theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly currentTheme = signal<AppTheme>('dark');
  readonly theme = this.currentTheme.asReadonly();

  constructor() {
    const savedTheme = this.readSavedTheme();
    const initialTheme =
      savedTheme ??
      (this.document.documentElement.getAttribute('data-theme') === 'light'
        ? 'light'
        : 'dark');

    this.applyTheme(initialTheme);
  }

  toggleTheme(): void {
    const nextTheme = this.theme() === 'dark' ? 'light' : 'dark';
    this.applyTheme(nextTheme);

    if (this.isBrowser) {
      this.document.defaultView?.localStorage.setItem(
        THEME_STORAGE_KEY,
        nextTheme
      );
    }
  }

  private readSavedTheme(): AppTheme | null {
    if (!this.isBrowser) {
      return null;
    }

    const savedTheme =
      this.document.defaultView?.localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null;
  }

  private applyTheme(theme: AppTheme): void {
    this.currentTheme.set(theme);
    this.document.documentElement.setAttribute('data-theme', theme);
  }
}
