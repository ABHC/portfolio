/* -----------------------------------------
 * TRANSLATIONS CORE
 * Generic, project-agnostic: knows nothing about namespaces or keys.
 * Copy as-is into another project (or extract to a package later).
 * ----------------------------------------- */
import { derived, writable, type Readable, type Writable } from 'svelte/store';

// Mirrors Candidate, turning any key absent from Reference into never — rejects extra keys at any depth
type NoExtraKeys<Reference, Candidate> = Candidate extends object
	? {
			[Key in keyof Candidate]: Key extends keyof Reference
				? NoExtraKeys<Reference[Key], Candidate[Key]>
				: never;
		}
	: Candidate;

// Every locale must match the source locale exactly: no missing key, no extra key
type SameShapeAs<Locales, Source extends keyof Locales> = {
	[Code in keyof Locales]: Locales[Source] & NoExtraKeys<Locales[Source], Locales[Code]>;
};

export interface TranslationsOptions<LocaleCode extends string> {
	source_locale: LocaleCode;
	// Falls back to source_locale
	default_locale?: LocaleCode;
	// localStorage key remembering the user's choice; omit to disable persistence
	storage_key?: string;
}

export interface TranslationsStore<LocaleCode extends string, Translation> {
	translations: Record<LocaleCode, Translation>;
	available_locales: LocaleCode[];
	locale: Writable<LocaleCode>;
	trans: Readable<Translation>;
	isLocale: (value: string) => value is LocaleCode;
	// Browser only: stored choice > navigator language > default
	detectLocale: () => LocaleCode;
}

export function createTranslations<
	Locales extends Record<string, object>,
	Source extends keyof Locales & string
>(
	translations: Locales & SameShapeAs<Locales, Source>,
	options: TranslationsOptions<Source>
): TranslationsStore<keyof Locales & string, Locales[Source]> {
	type LocaleCode = keyof Locales & string;
	type Translation = Locales[Source];

	const { source_locale, default_locale = source_locale, storage_key = undefined } = options;
	const by_locale = translations as Record<LocaleCode, Translation>;
	const available_locales = Object.keys(translations) as LocaleCode[];
	const is_browser = typeof window !== 'undefined';

	const isLocale = (value: string): value is LocaleCode =>
		available_locales.includes(value as LocaleCode);

	function readStored(): string | null {
		if (!is_browser || !storage_key) return null;
		try {
			return localStorage.getItem(storage_key);
		} catch {
			return null;
		}
	}

	function detectLocale(): LocaleCode {
		const stored = readStored();
		if (stored && isLocale(stored)) return stored;

		if (is_browser) {
			const navigator_lang = (navigator.language || '').split('-')[0];
			if (isLocale(navigator_lang)) return navigator_lang;
		}
		return default_locale;
	}

	const locale = writable<LocaleCode>(default_locale);
	const trans = derived(locale, ($locale) => by_locale[$locale]);

	if (is_browser && storage_key) {
		const key = storage_key;
		// Skip the initial emission so the default never overwrites a stored choice
		let initialized = false;
		locale.subscribe((value) => {
			if (!initialized) {
				initialized = true;
				return;
			}
			try {
				localStorage.setItem(key, value);
			} catch {
				// Storage unavailable (private mode, blocked): choice just isn't remembered
			}
		});
	}

	return {
		translations: by_locale,
		available_locales,
		locale,
		trans,
		isLocale,
		detectLocale
	};
}
