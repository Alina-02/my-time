import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ACTIVITIES } from '../data/activities';
import { TASKS, TaskIcon, type TaskId } from '../data/tasks';
import { useI18n, type Messages } from '../i18n';
import { MIN, addDays, startOfWeek, today } from '../lib/dates';
import { fmtDayLong, monthShort } from '../lib/format';
import { didTask, sum, taskDays, tasksOn, type DayTotals } from '../lib/sessions';
import { bestStreak, currentStreak } from '../lib/streaks';
import type { AppState } from '../state/storage';

// 'all' / id de actividad / 'tasks' / 'task:id'
export type HeatFilter = string;

interface Source {
  color: string;
  days: number[];                 // días candidatos para la mejor racha
  value: (d: Date) => number;     // > 0 = ese día cuenta
  level: (v: number) => number;   // 0..4
  fmt: (v: number) => string;
  detail: (d: Date) => string;
}

// Nivel de color según los minutos del día: 0, <15, <30, <60, 60+
const minutesLevel = (t: number) => !t ? 0 : t < 15 * MIN ? 1 : t < 30 * MIN ? 2 : t < 60 * MIN ? 3 : 4;

function heatSource(filter: HeatFilter, state: AppState, days: DayTotals, t: Messages): Source {
  if (filter.startsWith('task')) {
    const id = filter === 'tasks' ? null : filter.slice(5) as TaskId;
    const doneOn = (d: Date) => TASKS.filter(t => (!id || t.id === id) && tasksOn(state, d).includes(t.id));
    return {
      color: 'var(--accent)',
      days: taskDays(state),
      value: id ? d => +didTask(state, id, d) : d => doneOn(d).length,
      level: id ? v => v ? 4 : 0 : v => Math.min(4, Math.ceil(v / TASKS.length * 4)),
      fmt: id ? v => v ? t.stats.done : t.stats.notDone : v => `${v}/${TASKS.length}`,
      detail: d => {
        const n = doneOn(d).map(task => t.tasks[task.id]);
        return n.length ? `${n.join(' · ')}${id ? '' : ` (${n.length}/${TASKS.length})`}` : t.stats.noTasks;
      },
    };
  }
  const j = filter === 'all' ? null : ACTIVITIES.findIndex(a => a.id === filter);
  return {
    color: j == null ? 'var(--accent)' : ACTIVITIES[j].color,
    days: [...days.keys()],
    value: d => { const v = days.get(+d); return v ? (j == null ? sum(v) : v[j]) : 0; },
    level: minutesLevel,
    fmt: v => v ? t.dur(v) : t.stats.nothing,
    detail: d => {
      const v = days.get(+d) || ACTIVITIES.map(() => 0);
      const parts = ACTIVITIES.map((a, i) => (j == null || i === j) && v[i] ? `${t.activities[a.id]} ${t.dur(v[i])}` : null).filter(Boolean);
      return parts.length ? parts.join(' · ') : t.stats.noRecords;
    },
  };
}

interface Props {
  state: AppState;
  days: DayTotals;
  filter: HeatFilter;
  onFilter: (f: HeatFilter) => void;
}

// Calendario de las últimas 53 semanas, al estilo de GitHub
export function Heatmap({ state, days, filter, onFilter }: Props) {
  const { t } = useI18n();
  const [selected, setSelected] = useState<number | null>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const src = useMemo(() => heatSource(filter, state, days, t), [filter, state, days, t]);

  // Empezar viendo las semanas recientes
  useLayoutEffect(() => {
    scroll.current!.scrollLeft = scroll.current!.scrollWidth;
  }, []);

  const end = today();
  const start = addDays(startOfWeek(end), -52 * 7);
  const weeks: Date[] = [], cells: Date[] = [];
  for (let w = start; w <= end; w = addDays(w, 7)) weeks.push(w);
  for (let d = start; d <= end; d = addDays(d, 1)) cells.push(d);

  const done = (d: Date) => src.value(d) > 0;
  const count = cells.filter(done).length;

  const chip = (id: HeatFilter, label: ReactNode, color = 'var(--accent)') => (
    <button key={id} className={`chip${id === filter ? ' on' : ''}`} style={{ '--c': color } as CSSProperties}
            onClick={() => onFilter(id)}>{label}</button>
  );

  return (
    <div className="card">
      <h2 className="card-title">{t.stats.calendar}</h2>
      <div className="chips">
        <div className="chip-row">
          <span className="chip-label">{t.tabs.timers}</span>
          {chip('all', t.stats.all)}
          {ACTIVITIES.map(a => chip(a.id, `${a.icon} ${t.activities[a.id]}`, a.color))}
        </div>
        <div className="chip-row">
          <span className="chip-label">{t.tabs.tasks}</span>
          {chip('tasks', t.stats.all)}
          {TASKS.map(task => chip(`task:${task.id}`, <><TaskIcon task={task} />{t.tasks[task.id]}</>))}
        </div>
      </div>

      <div className="summary three">
        <div><span className="muted">{t.stats.currentStreak}</span><strong>{t.days(currentStreak(done))}</strong></div>
        <div><span className="muted">{t.stats.bestStreak}</span><strong>{t.days(bestStreak(src.days, done))}</strong></div>
        <div><span className="muted">{t.stats.daysYear}</span><strong>{count}</strong></div>
      </div>

      <div className="heat">
        <div className="heat-days muted" aria-hidden="true">
          {['', ...t.weekdayInitials.map((l, i) => i % 2 === 0 && i < 6 ? l : ''), ''].map((l, i) => <span key={i}>{l}</span>)}
        </div>
        <div ref={scroll} className="heat-scroll">
          <div className="heat-months">
            {weeks.map((w, i) => {
              // Etiqueta del mes en la semana que contiene su día 1 (la primera columna se deja vacía para que no se corte)
              const last = addDays(w, 6);
              return <span key={i}>{i > 0 && last.getDate() <= 7 ? monthShort(last, t.locale) : ''}</span>;
            })}
          </div>
          <div className="heat-grid" style={{ '--hc': src.color } as CSSProperties}>
            {cells.map(d => {
              const v = src.value(d);
              return <button key={+d} className={`cell l${src.level(v)}${+d === selected ? ' sel' : ''}`}
                             aria-label={`${d.getDate()}/${d.getMonth() + 1}: ${src.fmt(v)}`}
                             onClick={() => setSelected(+d === selected ? null : +d)} />;
            })}
          </div>
        </div>
      </div>

      <div className="heat-legend muted" style={{ '--hc': src.color } as CSSProperties}>
        {t.stats.less} {[0, 1, 2, 3, 4].map(l => <i key={l} className={`cell${l ? ` l${l}` : ''}`} />)} {t.stats.more}
      </div>
      <p className="chart-detail muted">
        {selected != null ? `${fmtDayLong(new Date(selected), t.locale)}: ${src.detail(new Date(selected))}` : t.stats.tapDay}
      </p>
    </div>
  );
}
