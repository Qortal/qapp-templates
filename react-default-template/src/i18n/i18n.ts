import i18n, { type InitOptions } from 'i18next';
import { initReactI18next } from 'react-i18next';
import {
  capitalizeAll,
  capitalizeFirstChar,
  capitalizeFirstWord,
} from './processors';

interface LocaleModule {
  default: Record<string, string>;
}

// Load all locale JSON files
const modules = import.meta.glob('./locales/**/*.json', {
  eager: true,
}) as Record<string, LocaleModule>;

// Dynamically detect unique language codes
export const supportedLanguages: string[] = Array.from(
  new Set(
    Object.keys(modules)
      .map((path) => {
        const match = path.match(/\.\/locales\/([^/]+)\//);
        return match ? match[1] : null;
      })
      .filter((lang): lang is string => typeof lang === 'string')
  )
);

// Construct i18n resources object
const resources: NonNullable<InitOptions['resources']> = {};

for (const path in modules) {
  // Path format: './locales/en/core.json'
  const match = path.match(/\.\/locales\/([^/]+)\/([^/]+)\.json$/);
  if (!match) continue;

  const [, lang, ns] = match;
  resources[lang] = resources[lang] || {};
  resources[lang][ns] = modules[path].default;
}

i18n
  .use(initReactI18next)
  .use(capitalizeAll)
  .use(capitalizeFirstChar)
  .use(capitalizeFirstWord)
  .init({
    resources,
    fallbackLng: 'en',
    lng: navigator.language,
    supportedLngs: supportedLanguages,
    ns: ['core'],
    defaultNS: 'core',
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    debug: import.meta.env.MODE === 'development',
  });

export default i18n;
