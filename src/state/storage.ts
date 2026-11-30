import type { ActivityId } from '../data/activities';
import type { TaskId } from '../data/tasks';

// Mismo formato y clave que la versión anterior de la app, para conservar los datos
export interface Session {
  a: ActivityId;
  s: number;  // inicio (ms)
  e: number;  // fin (ms)
}

export interface AppState {
  sessions: Session[];
  running: Partial<Record<ActivityId, number>>;  // relojes en marcha: inicio (ms)
  pending: Session | null;                       // sesión parada que espera confirmación
  tasks: Record<string, TaskId[]>;               // 'AAAA-MM-DD' -> tareas hechas ese día
}

const STORE_KEY = 'mis-tiempos-v1';

// Acepta los datos guardados o una copia importada; null si no tienen el formato esperado
export function parseState(d: unknown): AppState | null {
  if (!d || typeof d !== 'object' || !Array.isArray((d as AppState).sessions)) return null;
  const x = d as Partial<AppState>;
  return { sessions: x.sessions!, running: x.running || {}, pending: x.pending || null, tasks: x.tasks || {} };
}

export function loadState(): AppState {
  try {
    const d = parseState(JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null'));
    if (d) return d;
  } catch { /* datos vacíos o corruptos */ }
  return { sessions: [], running: {}, pending: null, tasks: {} };
}

export function saveState(state: AppState, errorMessage: string) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch { alert(errorMessage); }
}
