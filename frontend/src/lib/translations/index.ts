import { createTranslations } from './core';
import en from './locales/en';
import fr from './locales/fr';

export const { translations, available_locales, locale, trans, detectLocale } = createTranslations(
	{ en, fr },
	{ source_locale: 'en', storage_key: 'locale' }
);

export type Locale = (typeof available_locales)[number];
export type Translation = typeof en;
