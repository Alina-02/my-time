export type ActivityId = 'dance' | 'korean' | 'read';

export interface Activity {
  id: ActivityId;
  icon: string;
  color: string;
}

// Los nombres están en los diccionarios (src/i18n); los colores cambian con la estación (styles.css)
export const ACTIVITIES: Activity[] = [
  { id: 'dance',  icon: '💃', color: 'var(--c-dance)' },
  { id: 'korean', icon: '한', color: 'var(--c-korean)' },
  { id: 'read',   icon: '📖', color: 'var(--c-read)' },
];

export const activityById = (id: string) => ACTIVITIES.find(a => a.id === id);
