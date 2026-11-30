import { addDays, today } from './dates';

// Sirven para actividades y tareas: `done` dice si un día cuenta.

// Días seguidos hasta hoy. Si hoy aún no se ha hecho, la racha de ayer sigue viva.
export function currentStreak(done: (day: Date) => boolean) {
  const t = today();
  let d = done(t) ? t : addDays(t, -1);
  let n = 0;
  while (done(d)) { n++; d = addDays(d, -1); }
  return n;
}

// days: inicios de día (ms) candidatos
export function bestStreak(days: number[], done: (day: Date) => boolean) {
  const list = days.filter(k => done(new Date(k))).sort((a, b) => a - b);
  let best = 0, run = 0;
  list.forEach((k, i) => {
    run = i && +addDays(new Date(list[i - 1]), 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}
