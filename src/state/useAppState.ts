import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActivityId } from '../data/activities';
import type { TaskId } from '../data/tasks';
import { useI18n } from '../i18n';
import { dateKey } from '../lib/dates';
import { loadState, saveState, type AppState, type Session } from './storage';

const sameSession = (a: Session, b: Session) => a.a === b.a && a.s === b.s && a.e === b.e;

// Estado de la app guardado en el dispositivo, con las acciones que lo modifican
export function useAppState() {
  const { t } = useI18n();
  const [state, setState] = useState<AppState>(loadState);
  const loaded = useRef(state);

  // Guardar cada cambio (salvo el estado recién cargado)
  useEffect(() => {
    if (state !== loaded.current) saveState(state, t.saveError);
  }, [state]);  // el mensaje solo hace falta si falla; no hay que volver a guardar al cambiar de idioma

  // Al volver a la app, recargar (por si se cambió desde otra pestaña)
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      loaded.current = loadState();
      setState(loaded.current);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);

  return {
    state,

    startTimer: (id: ActivityId) =>
      update(s => ({ ...s, running: { ...s.running, [id]: Date.now() } })),

    // Para el reloj y deja la sesión pendiente de confirmar (si duró al menos 1 s)
    stopTimer: (id: ActivityId) => update(s => {
      const start = s.running[id];
      if (start == null) return s;
      const { [id]: _, ...running } = s.running;
      const e = Date.now();
      return { ...s, running, pending: e - start >= 1000 ? { a: id, s: start, e } : null };
    }),

    savePending: (session: Session) =>
      update(s => ({ ...s, sessions: [...s.sessions, session], pending: null })),

    discardPending: () => update(s => ({ ...s, pending: null })),

    removeSession: (session: Session) =>
      update(s => ({ ...s, sessions: s.sessions.filter(x => !sameSession(x, session)) })),

    toggleTask: (day: Date, id: TaskId) => update(s => {
      const k = dateKey(day);
      const list = s.tasks[k] || [];
      const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
      const { [k]: _, ...tasks } = s.tasks;
      return { ...s, tasks: next.length ? { ...tasks, [k]: next } : tasks };
    }),

    replaceAll: (next: AppState) => update(() => next),
  };
}

export type AppActions = Omit<ReturnType<typeof useAppState>, 'state'>;
