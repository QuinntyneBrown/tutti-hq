import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type TuttiTheme = 'light' | 'dark';
export const TUTTI_THEME_STORAGE_KEY = 'tutti-hq-theme';

/**
 * Applies Paper Light / Night Dark tokens via `data-theme` on <html> (L2-002).
 * The cached preference is applied before first paint by `theme-init.js`;
 * this service keeps it in sync and lets the app persist it through the API.
 */
@Injectable({ providedIn: 'root' })
export class TuttiThemeService {
  private readonly doc = inject(DOCUMENT);
  readonly theme = signal<TuttiTheme>(this.readInitial());

  constructor() {
    this.apply(this.theme());
  }

  set(theme: TuttiTheme): void {
    this.theme.set(theme);
    this.apply(theme);
    try {
      this.doc.defaultView?.localStorage.setItem(TUTTI_THEME_STORAGE_KEY, theme);
    } catch {
      /* storage unavailable — theme still applies for this session */
    }
  }

  toggle(): TuttiTheme {
    const next: TuttiTheme = this.theme() === 'dark' ? 'light' : 'dark';
    this.set(next);
    return next;
  }

  private apply(theme: TuttiTheme): void {
    const root = this.doc.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
  }

  private readInitial(): TuttiTheme {
    const attr = this.doc.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    try {
      const stored = this.doc.defaultView?.localStorage.getItem(TUTTI_THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') return stored;
    } catch {
      /* ignore */
    }
    return 'light';
  }
}
