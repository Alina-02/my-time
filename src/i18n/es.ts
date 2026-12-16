import type { ActivityId } from '../data/activities';
import type { TaskId } from '../data/tasks';

const pad = (n: number) => String(n).padStart(2, '0');

// Castellano: es la referencia, los demás idiomas deben tener las mismas claves
export const es = {
  locale: 'es-ES',
  appName: 'Mis tiempos',
  languageName: 'Español',

  // Formatos
  days: (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`,
  dur: (ms: number) => {
    const mins = Math.floor(ms / 60000);
    if (ms > 0 && mins === 0) return '<1 min';
    const h = Math.floor(mins / 60), m = mins % 60;
    if (!h) return `${m} min`;
    return m ? `${h} h ${pad(m)} min` : `${h} h`;
  },
  weekdayInitials: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
  monthInitials: ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],

  activities: { dance: 'Dance', korean: 'Korean', read: 'Read' } satisfies Record<ActivityId, string>,
  tasks: {
    puente: 'Puente', pino: 'Pino', split: 'Split', giros: 'Giros',
    pierna: 'Levantamiento pierna', control: 'Control corporal', impro: 'Impro', coreos: 'Coreos',
  } satisfies Record<TaskId, string>,

  tabs: { timers: 'Relojes', tasks: 'Tareas', stats: 'Estadísticas' },
  today: 'Hoy',
  yesterday: 'Ayer',
  keepStreak: 'Hazlo hoy para no perder la racha',

  timers: {
    morning: 'Buenos días ☕',
    afternoon: 'Buenas tardes 🍵',
    night: 'Buenas noches 🌙',
    running: (clock: string) => `En marcha · ${clock}`,
    tapToStart: 'Toca para empezar',
    start: (name: string) => `Iniciar ${name}`,
    stop: (name: string) => `Parar ${name}`,
    todayTotal: 'Total de hoy:',
  },

  confirm: {
    question: '¿Está bien el tiempo?',
    minus5: 'Quitar 5 minutos',
    plus5: 'Añadir 5 minutos',
    hours: 'Horas',
    minutes: 'Minutos',
    h: 'h',
    min: 'min',
    discard: 'Descartar',
    save: 'Guardar',
    discardConfirm: '¿Descartar esta sesión? No se guardará.',
    saved: (name: string, dur: string) => `${name}: ${dur} guardados`,
    undo: 'Deshacer',
  },

  tasksScreen: {
    script: 'a practicar 🩰',
    prevDay: 'Día anterior',
    nextDay: 'Día siguiente',
    progress: (n: number, total: number) => `${n} de ${total}`,
    complete: '¡Día completo! 🎉',
    letsGo: '¡A por ello!',
    left: (n: number) => n === 1 ? 'Te queda 1' : `Te quedan ${n}`,
    streak: (days: string) => `🔥 ${days} seguidos con alguna tarea`,
    noStreak: 'Marca una tarea para empezar tu racha',
  },

  stats: {
    script: 'poco a poco ✍️',
    week: 'Semana',
    month: 'Mes',
    year: 'Año',
    prev: 'Periodo anterior',
    next: 'Periodo siguiente',
    total: 'Total',
    dailyAvg: 'Media diaria',
    empty: 'Sin registros en este periodo',
    tapBar: 'Toca una barra para ver el detalle',
    noRecords: 'sin registros',
    fullDays: 'Días completos',
    avgOf: (avg: string, total: number) => `${avg} de ${total}`,
    ofDays: (total: number) => `/ ${total} ${total === 1 ? 'día' : 'días'}`,
    calendar: 'Calendario',
    all: 'Todas',
    currentStreak: 'Racha actual',
    bestStreak: 'Mejor racha',
    daysYear: 'Días (12 meses)',
    less: 'Menos',
    more: 'Más',
    tapDay: 'Toca un día para ver el detalle',
    noTasks: 'sin tareas',
    done: 'hecha',
    notDone: 'sin hacer',
    nothing: 'nada',
    language: 'Idioma',
    export: 'Exportar copia',
    import: 'Importar copia',
    importConfirm: 'Esto reemplazará los datos actuales por los de la copia. ¿Continuar?',
    importInvalid: 'El archivo no es una copia válida.',
  },

  // Widgets de Android ({h}, {m}: horas y minutos; {mm}: minutos con dos cifras)
  widget: {
    start: 'Empezar', stop: 'Parar', today: 'Hoy', running: 'En marcha',
    tasksTitle: 'Tareas de hoy', streaksTitle: 'Rachas', tasksRow: 'Tareas', todayLeft: 'falta hoy',
    durM: '{m} min', durH: '{h} h', durHM: '{h} h {mm} min',
  },

  saveError: 'No se han podido guardar los datos en este dispositivo.',
};

export type Messages = typeof es;
