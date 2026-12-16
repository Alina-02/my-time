import { useCallback, useEffect, useState } from 'react';
import { useI18n } from './i18n';
import { isNative, widgetConfig, Widgets } from './native/widgets';
import { applySeason, seasonOf } from './lib/season';
import { useAppState } from './state/useAppState';
import type { Session } from './state/storage';
import { ConfirmDialog } from './components/ConfirmDialog';
import { TabBar, type View } from './components/TabBar';
import { Toast, type ToastData } from './components/Toast';
import { StatsScreen, type StatsUi } from './screens/StatsScreen';
import { TasksScreen } from './screens/TasksScreen';
import { TimersScreen } from './screens/TimersScreen';

export function App() {
  const { t } = useI18n();
  const { state, ...actions } = useAppState();
  const [view, setView] = useState<View>('timers');
  const [statsUi, setStatsUi] = useState<StatsUi>({ type: 'week', offset: 0, heat: 'all' });
  const [toast, setToast] = useState<ToastData | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  // Estación: al abrir, al volver a la app y al cambiar entre modo claro y oscuro
  const [season, setSeason] = useState(() => seasonOf(new Date()));
  useEffect(() => {
    const refresh = () => setSeason(seasonOf(new Date()));
    const reapply = () => applySeason(seasonOf(new Date()));  // --bg cambia con el modo oscuro
    const dark = matchMedia('(prefers-color-scheme: dark)');
    document.addEventListener('visibilitychange', refresh);
    dark.addEventListener('change', reapply);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      dark.removeEventListener('change', reapply);
    };
  }, []);
  useEffect(() => applySeason(season), [season]);

  // Widgets de Android: textos en el idioma elegido y colores de cada estación
  useEffect(() => {
    if (isNative) Widgets.setConfig({ config: widgetConfig(t) });
  }, [t]);

  const changeView = (v: View) => {
    setView(v);
    window.scrollTo(0, 0);
  };

  const save = (session: Session) => {
    actions.savePending(session);
    setToast({
      text: t.confirm.saved(t.activities[session.a], t.dur(session.e - session.s)),
      onUndo: () => actions.removeSession(session),
    });
  };

  return <>
    <main>
      {view === 'timers' && <TimersScreen state={state} actions={actions} />}
      {view === 'tasks' && <TasksScreen state={state} actions={actions} />}
      {view === 'stats' && <StatsScreen state={state} actions={actions} ui={statsUi} setUi={setStatsUi} />}
    </main>
    <TabBar view={view} onChange={changeView} />
    <Toast toast={toast} onClose={closeToast} />
    <ConfirmDialog pending={state.pending} onSave={save} onDiscard={actions.discardPending} />
  </>;
}
