import type { ReactNode } from 'react';

export type TaskId = 'puente' | 'pino' | 'split' | 'giros' | 'pierna' | 'control' | 'impro' | 'coreos';

export interface Task {
  id: TaskId;
  icon: ReactNode;  // trazos de un icono de línea 24×24
}

// Iconos de línea (trazo redondeado) dibujados para cada tarea. Los nombres están en src/i18n.
export const TASKS: Task[] = [
  { id: 'puente', icon: <>
    <path d="M3 21h18" />
    <path d="M4.6 20.6L6.8 14c1.5-4.5 4.7-6.4 8.2-5.4 2 .6 3.3 2.4 3.6 4.4l.7 7.6" />
    <circle cx="9" cy="16.1" r="1.6" />
  </> },
  { id: 'pino', icon: <>
    <path d="M6.5 21h11" />
    <path d="M10.5 20.6l.9-6.3M13.5 20.6l-.9-6.3" />
    <circle cx="12" cy="17.7" r="1.4" />
    <path d="M12 14.3V8" />
    <path d="M12 8l-1.8-5M12 8l1.8-5" />
  </> },
  { id: 'split', icon: <>
    <path d="M2.5 20.5h19" />
    <path d="M12 20.5v-8.2" />
    <circle cx="12" cy="9.4" r="1.6" />
    <path d="M12 14.5L7.8 11M12 14.5l4.2-3.5" />
  </> },
  { id: 'giros', icon: <>
    <circle cx="12" cy="6.4" r="1.5" />
    <path d="M12 8v5.5v4.8" />
    <path d="M12 13.5l3 1.6-3 1.6" />
    <path d="M12 9.2c-2.6-.4-3.4-2.9-2-5.8M12 9.2c2.6-.4 3.4-2.9 2-5.8" />
    <path d="M8 18.3c-1.9.4-3 1-3 1.7 0 1.1 3.1 2 7 2s7-.9 7-2c0-.7-1.1-1.3-3-1.7" />
    <path d="M14.8 17.1l1.4 1.2-1.6.9" />
  </> },
  { id: 'pierna', icon: <>
    <path d="M5.5 21h7" />
    <circle cx="9" cy="4.6" r="1.6" />
    <path d="M9 6.4V13v7.6" />
    <path d="M9 13l7.5-8.5" />
    <path d="M9 8.6l-4 2.2M9 8.6l3.6-1.8" />
  </> },
  { id: 'control', icon: <>
    <path d="M8.5 21h7" />
    <circle cx="12" cy="4.4" r="1.6" />
    <path d="M12 6.2v7.3v7.1" />
    <path d="M12 13.5l3.6 2.4-3.6 1.6" />
    <path d="M5 8.6h14" />
  </> },
  { id: 'impro', icon: <>
    <path d="M11 3.5c.6 4 2.6 6 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.5 5.9-2.5 6.5-6.5z" />
    <path d="M18.5 15.5c.3 1.6 1.1 2.4 2.5 2.6-1.4.2-2.2 1-2.5 2.6-.3-1.6-1.1-2.4-2.5-2.6 1.4-.2 2.2-1 2.5-2.6z" />
  </> },
  { id: 'coreos', icon: <>
    <path d="M9 17.5V6l10-2.5V15" />
    <path d="M9 9.5l10-2.5" />
    <circle cx="6.8" cy="17.5" r="2.2" />
    <circle cx="16.8" cy="15" r="2.2" />
  </> },
];

export function TaskIcon({ task }: { task: Task }) {
  return <svg className="ti" viewBox="0 0 24 24" aria-hidden="true">{task.icon}</svg>;
}
