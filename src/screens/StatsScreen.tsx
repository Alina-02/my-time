import { useMemo, type ChangeEvent, type CSSProperties } from 'react';
import { ACTIVITIES } from '../data/activities';
import { TASKS, TaskIcon } from '../data/tasks';
import { LANGS, MESSAGES, useI18n } from '../i18n';
import { keyToDate } from '../lib/dates';
import { fmtDecimal } from '../lib/format';
import { didTask, sessionDayTotals, sum, timeIn, withRunning } from '../lib/sessions';
import { elapsedDays, getPeriod, type Period, type PeriodType } from '../lib/period';
import { currentStreak } from '../lib/streaks';
import { useNow } from '../lib/useNow';
import type { AppActions } from '../state/useAppState';
import { parseState, type AppState } from '../state/storage';
import { BarChart } from '../components/BarChart';
import { Heatmap, type HeatFilter } from '../components/Heatmap';

// Lo que se elige en esta pantalla; vive en App para no perderlo al cambiar de pestaña
export interface StatsUi {
  type: PeriodType;
  offset: number;
  heat: HeatFilter;
}

const PERIODS: PeriodType[] = ['week', 'month', 'year'];

interface Props {
  state: AppState;
  actions: AppActions;
  ui: StatsUi;
  setUi: (ui: StatsUi) => void;
}

export function StatsScreen({ state, actions, ui, setUi }: Props) {
  const { t } = useI18n();
  // Con algún reloj en marcha, refrescar cada 30 s
  const now = useNow(Object.keys(state.running).length ? 30000 : null);
  const base = useMemo(() => sessionDayTotals(state.sessions), [state.sessions]);
  const days = useMemo(() => withRunning(base, state.running, now), [base, state.running, now]);
  const p = getPeriod(ui.type, ui.offset, t);

  const totals = ACTIVITIES.map(a => timeIn(state, a.id, +p.from, +p.to, now));
  const total = sum(totals);
  const bars = p.buckets.map(b => {
    const parts = ACTIVITIES.map(a => timeIn(state, a.id, +b.from, +b.to, now));
    return { ...b, parts, total: sum(parts) };
  });

  return (
    <section className="view active" aria-label={t.tabs.stats}>
      <header className="top">
        <p className="script">{t.stats.script}</p>
        <h1>{t.tabs.stats}</h1>
      </header>

      <div className="segmented" role="tablist">
        {PERIODS.map(type => (
          <button key={type} role="tab" className={type === ui.type ? 'on' : ''}
                  onClick={() => setUi({ ...ui, type, offset: 0 })}>{t.stats[type]}</button>
        ))}
      </div>

      <div className="period-nav">
        <button className="nav-btn" aria-label={t.stats.prev} onClick={() => setUi({ ...ui, offset: ui.offset - 1 })}>‹</button>
        <span>{p.label}</span>
        <button className="nav-btn" aria-label={t.stats.next} disabled={ui.offset >= 0}
                onClick={() => setUi({ ...ui, offset: Math.min(0, ui.offset + 1) })}>›</button>
      </div>

      <div className="card">
        <div className="summary">
          <div><span className="muted">{t.stats.total}</span><strong>{t.dur(total)}</strong></div>
          <div><span className="muted">{t.stats.dailyAvg}</span><strong>{t.dur(total / elapsedDays(p))}</strong></div>
        </div>
        <BarChart key={`${ui.type}:${ui.offset}`} data={bars} />
      </div>

      <div className="card totals">
        {ACTIVITIES.map((a, i) => {
          const pct = total ? Math.round(totals[i] / total * 100) : 0;
          return (
            <div key={a.id} className="row" style={{ '--c': a.color } as CSSProperties}>
              <span className="icon small">{a.icon}</span>
              <div className="row-main">
                <div className="row-top"><span>{t.activities[a.id]}</span><strong>{t.dur(totals[i])}<small>{pct}%</small></strong></div>
                <div className="meter"><span style={{ width: `${pct}%`, background: a.color }} /></div>
              </div>
            </div>
          );
        })}
      </div>

      <TaskStats state={state} period={p} />

      <Heatmap state={state} days={days} filter={ui.heat} onFilter={heat => setUi({ ...ui, heat })} />

      <LanguageSwitch />

      <Backup state={state} onImport={actions.replaceAll} />
    </section>
  );
}

// Tareas del periodo: cuántos días se hizo cada una sobre los días transcurridos
function TaskStats({ state, period: p }: { state: AppState; period: Period }) {
  const { t } = useI18n();
  const total = elapsedDays(p);
  const keys = Object.keys(state.tasks).filter(k => { const d = keyToDate(k); return d >= p.from && d < p.to; });
  const counts = TASKS.map(task => keys.filter(k => state.tasks[k].includes(task.id)).length);
  const full = keys.filter(k => TASKS.every(task => state.tasks[k].includes(task.id))).length;

  return (
    <div className="card">
      <h2 className="card-title">{t.tabs.tasks}</h2>
      <div className="summary">
        <div><span className="muted">{t.stats.fullDays}</span><strong>{t.days(full)}</strong></div>
        <div><span className="muted">{t.stats.dailyAvg}</span><strong>{t.stats.avgOf(fmtDecimal(sum(counts) / total, t.locale), TASKS.length)}</strong></div>
      </div>
      <div className="totals">
        {TASKS.map((task, i) => {
          const pct = Math.round(counts[i] / total * 100);
          const s = currentStreak(d => didTask(state, task.id, d));
          return (
            <div key={task.id} className="row" style={{ '--c': 'var(--accent)' } as CSSProperties}>
              <span className="icon small"><TaskIcon task={task} /></span>
              <div className="row-main">
                <div className="row-top">
                  <span><span className="name">{t.tasks[task.id]}</span>{s > 0 && <em className="streak">🔥 {s}</em>}</span>
                  <strong>{counts[i]}<small>{t.stats.ofDays(total)}</small></strong>
                </div>
                <div className="meter"><span style={{ width: `${pct}%`, background: 'var(--accent)' }} /></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Selector de idioma: cada opción se muestra en su propio idioma
function LanguageSwitch() {
  const { t, lang, setLang } = useI18n();
  return (
    <div className="lang-switch">
      <span className="chip-label">{t.stats.language}</span>
      {LANGS.map(l => (
        <button key={l} className={`chip${l === lang ? ' on' : ''}`} lang={l} onClick={() => setLang(l)}>
          {MESSAGES[l].languageName}
        </button>
      ))}
    </div>
  );
}

// Exportar / importar una copia de todos los datos
function Backup({ state, onImport }: { state: AppState; onImport: (s: AppState) => void }) {
  const { t } = useI18n();

  const exportCopy = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mis-tiempos-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importCopy = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const d = parseState(JSON.parse(await file.text()));
      if (!d) throw new Error('formato');
      if (!confirm(t.stats.importConfirm)) return;
      onImport({ ...d, pending: null });
    } catch {
      alert(t.stats.importInvalid);
    }
  };

  return (
    <div className="data-actions">
      <button className="link-btn" onClick={exportCopy}>{t.stats.export}</button>
      <span className="muted">·</span>
      <label className="link-btn">{t.stats.import}<input type="file" accept="application/json,.json" hidden onChange={importCopy} /></label>
    </div>
  );
}
