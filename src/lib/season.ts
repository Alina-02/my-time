export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

// Hemisferio norte; los cambios caen aproximadamente en solsticios y equinoccios
export function seasonOf(d: Date): SeasonId {
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  if (md >= 1221 || md < 320) return 'winter';
  if (md < 621) return 'spring';
  if (md < 923) return 'summer';
  return 'autumn';
}

// Paleta (en styles.css), color de la barra del sistema e icono de la app
export function applySeason(id: SeasonId) {
  const root = document.documentElement;
  root.dataset.season = id;
  const set = (elId: string, attr: string, value: string) => {
    const el = document.getElementById(elId);
    if (el && el.getAttribute(attr) !== value) el.setAttribute(attr, value);
  };
  set('theme-color', 'content', getComputedStyle(root).getPropertyValue('--bg').trim());
  set('favicon', 'href', `icons/${id}-192.png`);
  set('touch-icon', 'href', `icons/${id}-192.png`);
  set('manifest', 'href', `manifest-${id}.webmanifest`);
}
