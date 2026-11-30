import { pad } from './dates';

// Formatos que dependen del idioma reciben su `locale` (p. ej. t.locale).
// Las duraciones y los "N días" están en los diccionarios de src/i18n.

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const monthShort = (d: Date, locale: string) => d.toLocaleDateString(locale, { month: 'short' }).replace('.', '');
export const fmtHour = (ms: number, locale: string) =>
  new Date(ms).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
export const fmtWeekday = (d: Date, locale: string) => capitalize(d.toLocaleDateString(locale, { weekday: 'long' }));
export const fmtDayLong = (d: Date, locale: string) =>
  capitalize(d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }));
export const fmtDecimal = (n: number, locale: string) =>
  n.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// 01:23:45
export function fmtClock(ms: number) {
  const t = Math.floor(ms / 1000);
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`;
}
