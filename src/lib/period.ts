import type { Messages } from '../i18n';
import { DAY, addDays, startOfDay, startOfWeek } from './dates';
import { capitalize } from './format';

export type PeriodType = 'week' | 'month' | 'year';

export interface Bucket {
  from: Date;
  to: Date;
  short: string;     // etiqueta bajo la barra
  long: string;      // texto del detalle
  current: boolean;  // hoy / este mes
}

export interface Period {
  from: Date;
  to: Date;
  label: string;
  buckets: Bucket[];
}

export function getPeriod(type: PeriodType, offset: number, t: Messages): Period {
  const now = new Date();
  const today = startOfDay(now);
  const dayLong = (d: Date) => d.toLocaleDateString(t.locale, { weekday: 'long', day: 'numeric', month: 'short' });

  if (type === 'week') {
    const from = addDays(startOfWeek(now), offset * 7);
    const last = addDays(from, 6);
    return {
      from, to: addDays(from, 7),
      label: new Intl.DateTimeFormat(t.locale, { day: 'numeric', month: 'short', year: 'numeric' }).formatRange(from, last),
      buckets: Array.from({ length: 7 }, (_, i) => {
        const d = addDays(from, i);
        return { from: d, to: addDays(d, 1), short: t.weekdayInitials[i], long: dayLong(d), current: +d === +today };
      }),
    };
  }

  if (type === 'month') {
    const from = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const to = new Date(from.getFullYear(), from.getMonth() + 1, 1);
    const days = Math.round((+to - +from) / DAY);
    return {
      from, to,
      label: capitalize(from.toLocaleDateString(t.locale, { month: 'long', year: 'numeric' })),
      buckets: Array.from({ length: days }, (_, i) => {
        const d = addDays(from, i);
        const n = i + 1;
        return { from: d, to: addDays(d, 1), short: n === 1 || n % 5 === 0 ? String(n) : '', long: dayLong(d), current: +d === +today };
      }),
    };
  }

  const year = now.getFullYear() + offset;
  return {
    from: new Date(year, 0, 1), to: new Date(year + 1, 0, 1),
    label: String(year),
    buckets: Array.from({ length: 12 }, (_, i) => {
      const d = new Date(year, i, 1);
      return { from: d, to: new Date(year, i + 1, 1), short: t.monthInitials[i],
               long: d.toLocaleDateString(t.locale, { month: 'long', year: 'numeric' }),
               current: offset === 0 && i === now.getMonth() };
    }),
  };
}

// Días transcurridos del periodo (para las medias): en el periodo actual solo hasta hoy
export function elapsedDays(p: Period) {
  const lastDay = startOfDay(new Date(Math.min(+p.to - 1, Date.now())));
  return Math.max(1, Math.round((+lastDay - +p.from) / DAY) + 1);
}
