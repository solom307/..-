export interface Ayah {
  n: number;
  t: string;
}

export interface Surah {
  number: number;
  name: string;
  revelation: 'makki' | 'madani';
  hasBismillah: boolean;
  ayahCount: number;
  ayahs: Ayah[];
}

export interface Bookmark {
  id: string;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  excerpt: string;
  createdAt: number;
}

export interface SavedReadingPosition {
  surahNumber: number;
  surahName: string;
  ayahNumber?: number;
  scrollY: number;
  savedAt: number;
}

export type ThemeMode = 'light' | 'dark';
export type DisplayMode = 'mushaf' | 'verses';
export type NumeralStyle = 'arabic' | 'western';

export interface ReaderSettings {
  theme: ThemeMode;
  displayMode: DisplayMode;
  numerals: NumeralStyle;
  wakeLockEnabled: boolean;
}

export interface ToastMessage {
  id: number;
  text: string;
  kind?: 'info' | 'success' | 'warning';
}
