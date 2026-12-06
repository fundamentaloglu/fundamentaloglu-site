import { useLocation } from 'react-router';
export type Locale = 'tr' | 'en';
export const localeFromPathname = (path: string): Locale => path.startsWith('/en') ? 'en' : 'tr';
export const localizedPath = (locale: Locale, path = '') => `${locale === 'en' ? '/en' : ''}/${path}`;
export function useLocale() { return localeFromPathname(useLocation().pathname); }
export const heroImage = 'https://images.hostinger.com/f545ba2d-5a58-4c94-9d22-4d796be99388/4a584b52-4467-4e68-8097-6954391d1c2f.png';
