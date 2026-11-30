import { useI18n } from '../i18n';
import { StatsTabIcon, TasksTabIcon, TimersTabIcon } from './icons';

export type View = 'timers' | 'tasks' | 'stats';

const TABS = [
  { view: 'timers', Icon: TimersTabIcon },
  { view: 'tasks', Icon: TasksTabIcon },
  { view: 'stats', Icon: StatsTabIcon },
] as const;

export function TabBar({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const { t } = useI18n();
  return (
    <nav className="tabbar">
      {TABS.map(({ view: v, Icon }) => (
        <button key={v} className={v === view ? 'on' : ''} onClick={() => onChange(v)}>
          <Icon />
          <span>{t.tabs[v]}</span>
        </button>
      ))}
    </nav>
  );
}
