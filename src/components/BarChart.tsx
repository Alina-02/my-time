import { useState } from 'react';
import { ACTIVITIES } from '../data/activities';
import { useI18n } from '../i18n';
import { capitalize } from '../lib/format';
import type { Bucket } from '../lib/period';

export interface BarData extends Bucket {
  parts: number[];  // ms por actividad
  total: number;
}

// Barras apiladas por actividad; al tocar una se ve el detalle
export function BarChart({ data }: { data: BarData[] }) {
  const { t } = useI18n();
  const [selected, setSelected] = useState<number | null>(null);
  const max = Math.max(...data.map(d => d.total));

  if (!max) {
    return <div className="chart"><div className="chart-empty">{t.stats.empty}</div></div>;
  }

  const sel = selected != null ? data[selected] : undefined;
  const parts = sel ? ACTIVITIES.map((a, j) => sel.parts[j] ? `${t.activities[a.id]} ${t.dur(sel.parts[j])}` : null).filter(Boolean) : [];

  return <>
    <div className={`chart${data.length > 12 ? ' dense' : ''}`}>
      {data.map((d, i) => (
        <button key={i} className={`bar-col${d.current ? ' current' : ''}${i === selected ? ' sel' : ''}`}
                aria-label={`${d.long}: ${t.dur(d.total)}`} onClick={() => setSelected(i === selected ? null : i)}>
          <span className="bar">
            {d.parts.map((ms, j) => ms > 0 && (
              <span key={j} style={{ height: `${ms / max * 100}%`, background: ACTIVITIES[j].color }} />
            ))}
          </span>
          <span className="bar-label">{d.short}</span>
        </button>
      ))}
    </div>
    <p className="chart-detail muted">
      {sel ? `${capitalize(sel.long)}: ${parts.length ? parts.join(' · ') : t.stats.noRecords}` : t.stats.tapBar}
    </p>
  </>;
}
