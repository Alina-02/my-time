import { useState, type CSSProperties } from 'react';
import { TASKS, TaskIcon } from '../data/tasks';
import { useI18n, type Messages } from '../i18n';
import { addDays, today } from '../lib/dates';
import { fmtDayLong, fmtWeekday } from '../lib/format';
import { didTask, tasksOn } from '../lib/sessions';
import { currentStreak } from '../lib/streaks';
import type { AppActions } from '../state/useAppState';
import type { AppState } from '../state/storage';
import { CheckIcon } from '../components/icons';

function message(done: number, t: Messages) {
  const left = TASKS.length - done;
  if (!left) return t.tasksScreen.complete;
  if (!done) return t.tasksScreen.letsGo;
  return t.tasksScreen.left(left);
}

export function TasksScreen({ state, actions }: { state: AppState; actions: AppActions }) {
  const { t } = useI18n();
  const [offset, setOffset] = useState(0);  // día que se está marcando: 0 = hoy, -1 = ayer...
  const now = today();
  const day = addDays(now, offset);
  const done = tasksOn(state, day);
  const n = TASKS.filter(task => done.includes(task.id)).length;
  const streak = currentStreak(d => didTask(state, null, d));

  return (
    <section className="view active" aria-label={t.tabs.tasks}>
      <header className="top">
        <p className="script">{t.tasksScreen.script}</p>
        <h1>{t.tabs.tasks}</h1>
      </header>

      <div className="period-nav">
        <button className="nav-btn" aria-label={t.tasksScreen.prevDay} onClick={() => setOffset(o => o - 1)}>‹</button>
        <span className="day-label">
          <span>{offset === 0 ? t.today : offset === -1 ? t.yesterday : fmtWeekday(day, t.locale)}</span>
          <small className="muted">{fmtDayLong(day, t.locale)}</small>
        </span>
        <button className="nav-btn" aria-label={t.tasksScreen.nextDay} disabled={offset >= 0}
                onClick={() => setOffset(o => Math.min(0, o + 1))}>›</button>
      </div>

      <div className={`card task-progress${n === TASKS.length ? ' complete' : ''}`}>
        <div className="ring" style={{ '--p': n / TASKS.length * 100 } as CSSProperties}>
          <span>{t.tasksScreen.progress(n, TASKS.length)}</span>
        </div>
        <div>
          <p className="task-msg">{message(n, t)}</p>
          <p className="muted">{streak ? t.tasksScreen.streak(t.days(streak)) : t.tasksScreen.noStreak}</p>
        </div>
      </div>

      <div className="task-list">
        {TASKS.map(task => {
          const isDone = done.includes(task.id);
          const s = currentStreak(d => didTask(state, task.id, d));
          const risk = !didTask(state, task.id, now);
          return (
            <button key={task.id} className={`task${isDone ? ' done' : ''}`} aria-pressed={isDone}
                    onClick={() => { navigator.vibrate?.(10); actions.toggleTask(day, task.id); }}>
              <span className="check"><CheckIcon /></span>
              <span className="task-main">
                <span className="task-name">{t.tasks[task.id]}</span>
                {s > 0 && (
                  <span className={`streak${risk ? ' at-risk' : ''}`} title={risk ? t.keepStreak : undefined}>🔥 {t.days(s)}</span>
                )}
              </span>
              <span className="task-icon"><TaskIcon task={task} /></span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
