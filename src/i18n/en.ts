import type { Messages } from './es';

const pad = (n: number) => String(n).padStart(2, '0');

export const en: Messages = {
  locale: 'en-GB',
  appName: 'My Time',
  languageName: 'English',

  days: (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`,
  dur: (ms: number) => {
    const mins = Math.floor(ms / 60000);
    if (ms > 0 && mins === 0) return '<1 min';
    const h = Math.floor(mins / 60), m = mins % 60;
    if (!h) return `${m} min`;
    return m ? `${h} h ${pad(m)} min` : `${h} h`;
  },
  weekdayInitials: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  monthInitials: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],

  activities: { dance: 'Dance', korean: 'Korean', read: 'Read' },
  tasks: {
    puente: 'Bridge', pino: 'Handstand', split: 'Splits', giros: 'Turns',
    pierna: 'Leg raise', control: 'Body control', impro: 'Improv', coreos: 'Choreos',
  },

  tabs: { timers: 'Timers', tasks: 'Tasks', stats: 'Stats' },
  today: 'Today',
  yesterday: 'Yesterday',
  keepStreak: 'Do it today to keep your streak',

  timers: {
    morning: 'Good morning ☕',
    afternoon: 'Good afternoon 🍵',
    night: 'Good evening 🌙',
    running: (clock: string) => `Running · ${clock}`,
    tapToStart: 'Tap to start',
    start: (name: string) => `Start ${name}`,
    stop: (name: string) => `Stop ${name}`,
    todayTotal: 'Today’s total:',
  },

  confirm: {
    question: 'Is the time right?',
    minus5: 'Remove 5 minutes',
    plus5: 'Add 5 minutes',
    hours: 'Hours',
    minutes: 'Minutes',
    h: 'h',
    min: 'min',
    discard: 'Discard',
    save: 'Save',
    discardConfirm: 'Discard this session? It won’t be saved.',
    saved: (name: string, dur: string) => `${name}: ${dur} saved`,
    undo: 'Undo',
  },

  tasksScreen: {
    script: 'time to practise 🩰',
    prevDay: 'Previous day',
    nextDay: 'Next day',
    progress: (n: number, total: number) => `${n} of ${total}`,
    complete: 'Day complete! 🎉',
    letsGo: 'Let’s go!',
    left: (n: number) => `${n} to go`,
    streak: (days: string) => `🔥 ${days} in a row with a task`,
    noStreak: 'Tick off a task to start your streak',
  },

  stats: {
    script: 'little by little ✍️',
    week: 'Week',
    month: 'Month',
    year: 'Year',
    prev: 'Previous period',
    next: 'Next period',
    total: 'Total',
    dailyAvg: 'Daily average',
    empty: 'Nothing logged in this period',
    tapBar: 'Tap a bar to see the details',
    noRecords: 'nothing logged',
    fullDays: 'Full days',
    avgOf: (avg: string, total: number) => `${avg} of ${total}`,
    ofDays: (total: number) => `/ ${total} ${total === 1 ? 'day' : 'days'}`,
    calendar: 'Calendar',
    all: 'All',
    currentStreak: 'Current streak',
    bestStreak: 'Best streak',
    daysYear: 'Days (12 months)',
    less: 'Less',
    more: 'More',
    tapDay: 'Tap a day to see the details',
    noTasks: 'no tasks',
    done: 'done',
    notDone: 'not done',
    nothing: 'nothing',
    language: 'Language',
    export: 'Export backup',
    import: 'Import backup',
    importConfirm: 'This will replace your current data with the backup. Continue?',
    importInvalid: 'That file isn’t a valid backup.',
  },

  widget: {
    start: 'Start', stop: 'Stop', today: 'Today', running: 'Running',
    tasksTitle: 'Today’s tasks', streaksTitle: 'Streaks', tasksRow: 'Tasks', todayLeft: 'due today',
    durM: '{m} min', durH: '{h} h', durHM: '{h} h {mm} min',
  },

  saveError: 'Your data couldn’t be saved on this device.',
};
