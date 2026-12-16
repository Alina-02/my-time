import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { ACTIVITIES } from '../data/activities';
import { TASKS } from '../data/tasks';
import type { Messages } from '../i18n';

// Puente con la app de Android (android/app/src/main/java/.../WidgetsPlugin.java).
// En Android los datos viven en el almacenamiento nativo, que comparten la app y los widgets;
// en el navegador (PWA) no existe y todo sigue en localStorage.

interface WidgetsPlugin {
  getState(): Promise<{ state: string | null }>;
  setState(o: { state: string }): Promise<void>;
  setConfig(o: { config: string }): Promise<void>;
  // Al volver a la app (los widgets pueden haber cambiado los datos mientras tanto)
  addListener(event: 'resume', cb: () => void): Promise<PluginListenerHandle>;
}

export const isNative = Capacitor.isNativePlatform();
export const Widgets = registerPlugin<WidgetsPlugin>('Widgets');

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const COLORS = ['bg', 'card', 'text', 'muted', 'line', 'track', 'accent', 'c-dance', 'c-korean', 'c-read'];

type Palette = Record<string, string>;

// Lee las paletas de cada estación (claro y oscuro) de styles.css, para que los widgets
// usen exactamente los mismos colores sin tener que copiarlos en Java.
function readPalettes() {
  const out: Record<string, { light: Palette; dark: Palette }> = {};
  for (const s of SEASONS) out[s] = { light: {}, dark: {} };

  const visit = (rules: CSSRuleList, dark: boolean) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSMediaRule) {
        if (rule.conditionText.includes('dark')) visit(rule.cssRules, true);
      } else if (rule instanceof CSSStyleRule) {
        const m = rule.selectorText.match(/^:root\[data-season=["']?(\w+)["']?\]$/);
        if (!m || !out[m[1]]) continue;
        const target = out[m[1]][dark ? 'dark' : 'light'];
        for (const c of COLORS) {
          const v = rule.style.getPropertyValue(`--${c}`).trim();
          if (v) target[c.replace('c-', '')] = v;
        }
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try { visit(sheet.cssRules, false); } catch { /* hoja de otro origen */ }
  }
  return out;
}

// Textos (en el idioma elegido), actividades, tareas y colores que necesitan los widgets
export function widgetConfig(t: Messages) {
  return JSON.stringify({
    strings: {
      ...t.widget,
      appName: t.appName,
      allDone: t.tasksScreen.complete,
      dayOne: t.days(1),
      dayMany: t.days(2).replace('2', '{n}'),
    },
    activities: ACTIVITIES.map(a => ({ id: a.id, icon: a.icon, name: t.activities[a.id] })),
    tasks: TASKS.map(x => ({ id: x.id, name: t.tasks[x.id] })),
    palettes: readPalettes(),
  });
}
