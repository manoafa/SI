import type { Language } from './types';
import { en } from './locales/en';
import { fr } from './locales/fr';
import { mg } from './locales/mg';
import { ko } from './locales/ko';
import { homeEn } from './locales/home/en';
import { homeFr } from './locales/home/fr';
import { homeMg } from './locales/home/mg';
import { homeKo } from './locales/home/ko';

export type { Language } from './types';

// Each language: the shared strings, then the homepage strings. Missing keys fall back to English.
export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: { ...en, ...homeEn },
  fr: { ...en, ...homeEn, ...fr, ...homeFr },
  mg: { ...en, ...homeEn, ...mg, ...homeMg },
  ko: { ...en, ...homeEn, ...ko, ...homeKo },
};
