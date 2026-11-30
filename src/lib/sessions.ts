import { ACTIVITIES } from '../data/activities';
import type { TaskId } from '../data/tasks';
import { addDays, dateKey, keyToDate, startOfDay } from './dates';
import type { AppState, Session } from '../state/storage';

export const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
const overlap = (s: number, e: number, from: number, to: number) => Math.max(0, Math.min(e, to) - Math.max(s, from));

// Tiempo de una actividad dentro de [from, to), contando también la sesión en marcha
export function timeIn(state: AppState, id: string, from: number, to: number, now = Date.now()) {
  let t = 0;
  for (const x of state.sessions) if (x.a === id) t += overlap(x.s, x.e, from, to);
  const running = state.running[id as Session['a']];
  if (running) t += overlap(running, now, from, to);
  return t;
}

// Tiempo por día: Map(inicioDelDíaMs -> [ms por actividad, en el orden de ACTIVITIES])
export type DayTotals = Map<number, number[]>;

function addToDays(map: DayTotals, id: string, s: number, e: number) {
  const j = ACTIVITIES.findIndex(a => a.id === id);
  if (j < 0) return;
  for (let d = startOfDay(new Date(s)); +d < e; d = addDays(d, 1)) {
    const t = overlap(s, e, +d, +addDays(d, 1));
    if (!t) continue;
    if (!map.has(+d)) map.set(+d, ACTIVITIES.map(() => 0));
    map.get(+d)![j] += t;
  }
}

export function sessionDayTotals(sessions: Session[]): DayTotals {
  const map: DayTotals = new Map();
  for (const x of sessions) addToDays(map, x.a, x.s, x.e);
  return map;
}

// Igual, sumando los relojes en marcha (sin modificar el mapa original)
export function withRunning(base: DayTotals, running: AppState['running'], now = Date.now()): DayTotals {
  const entries = Object.entries(running);
  if (!entries.length) return base;
  const map: DayTotals = new Map([...base].map(([k, v]) => [k, [...v]]));
  for (const [id, s] of entries) addToDays(map, id, s!, now);
  return map;
}

// j = índice de la actividad, o null para "cualquier actividad"
export function didOn(map: DayTotals, j: number | null, day: Date) {
  const v = map.get(+day);
  return !!v && (j == null ? sum(v) > 0 : v[j] > 0);
}

// ---------- Tareas ----------

export const tasksOn = (state: AppState, day: Date): TaskId[] => state.tasks[dateKey(day)] || [];

// id = una tarea, o null para "al menos una tarea"
export const didTask = (state: AppState, id: TaskId | null, day: Date) =>
  id == null ? tasksOn(state, day).length > 0 : tasksOn(state, day).includes(id);

export const taskDays = (state: AppState) => Object.keys(state.tasks).map(k => +keyToDate(k));
