import { useMemo, type CSSProperties } from 'react';
import { ACTIVITIES, type ActivityId } from '../data/activities';
import { useI18n, type Messages } from '../i18n';
import { addDays, today } from '../lib/dates';
import { fmtClock, fmtDayLong } from '../lib/format';
import { didOn, sessionDayTotals, timeIn, withRunning } from '../lib/sessions';
import { currentStreak } from '../lib/streaks';
import { useNow } from '../lib/useNow';
import type { AppActions } from '../state/useAppState';
import type { AppState } from '../state/storage';
import { PlayIcon, StopIcon } from '../components/icons';

function greeting(hour: number, t: Messages) {
  if (hour >= 6 && hour < 13) return t.timers.morning;
  if (hour >= 13 && hour < 21) return t.timers.afternoon;
  return t.timers.night;
}

interface Props {
  state: AppState;
  actions: AppActions;
}

export function TimersScreen({ state, actions }: Props) {
  const { t } = useI18n();
  const now = useNow(1000);
  const base = useMemo(() => sessionDayTotals(state.sessions), [state.sessions]);
  const days = withRunning(base, state.running, now);
  const day = today();
  const from = +day, to = +addDays(day, 1);

  const rows = ACTIVITIES.map((a, j) => ({
    a,
    name: t.activities[a.id],
    running: state.running[a.id],
    time: timeIn(state, a.id, from, to, now),
    streak: currentStreak(d => didOn(days, j, d)),
    doneToday: didOn(days, j, day),
  }));

  const toggle = (id: ActivityId) => {
    navigator.vibrate?.(15);
    if (state.running[id]) actions.stopTimer(id);
    else actions.startTimer(id);
  };

  return (
    <section className="view active" aria-label={t.tabs.timers}>
      <header className="top">
        <div className="top-row">
          <div>
            <p className="script">{greeting(new Date(now).getHours(), t)}</p>
            <h1>{t.today}</h1>
          </div>
        </div>
        <p className="muted">{fmtDayLong(new Date(now), t.locale)}</p>
      </header>

      <div className="timers">
        {rows.map(({ a, name, running, time, streak, doneToday }) => (
          <button key={a.id} className={`timer${running ? ' running' : ''}`} style={{ '--c': a.color } as CSSProperties}
                  aria-label={running ? t.timers.stop(name) : t.timers.start(name)} onClick={() => toggle(a.id)}>
            <span className="icon">{a.icon}</span>
            <span className="timer-info">
              <span className="timer-name">
                {name}
                {streak > 0 && (
                  <span className={`streak${doneToday ? '' : ' at-risk'}`}
                        title={doneToday ? undefined : t.keepStreak}>🔥 {t.days(streak)}</span>
                )}
              </span>
              <span className="timer-time">{fmtClock(time)}</span>
              <span className="timer-sub">{running ? t.timers.running(fmtClock(now - running)) : t.timers.tapToStart}</span>
            </span>
            <span className="play">{running ? <StopIcon /> : <PlayIcon />}</span>
          </button>
        ))}
      </div>

      <p className="today-total muted">{t.timers.todayTotal} <strong>{t.dur(rows.reduce((sum, r) => sum + r.time, 0))}</strong></p>
    </section>
  );
}
