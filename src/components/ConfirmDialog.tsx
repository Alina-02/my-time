import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { activityById } from '../data/activities';
import { useI18n } from '../i18n';
import { MIN, startOfDay } from '../lib/dates';
import { capitalize, fmtHour } from '../lib/format';
import type { Session } from '../state/storage';

interface Props {
  pending: Session | null;
  onSave: (session: Session) => void;
  onDiscard: () => void;
}

// Se mantiene la hora de inicio; si al alargar la sesión acabaría en el futuro, se adelanta el inicio
function editedSession(p: Session, dur: number): Session {
  const now = Date.now();
  let s = p.s, e = p.s + dur;
  if (e > now) { e = now; s = now - dur; }
  return { a: p.a, s, e };
}

// Al parar un reloj: "¿Está bien el tiempo?", con la duración editable antes de guardar
export function ConfirmDialog({ pending, onSave, onDiscard }: Props) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const [dur, setDur] = useState(0);
  // Texto de los campos, aparte de `dur` para no reescribirlos mientras se teclea
  const [fields, setFields] = useState({ h: '0', m: '0' });

  const setDuration = (ms: number) => {
    const d = Math.max(0, ms);
    const mins = Math.floor(d / MIN);
    setDur(d);
    setFields({ h: String(Math.floor(mins / 60)), m: String(mins % 60) });
  };

  // Se abre al haber una sesión pendiente y se cierra al resolverla. La clave evita reiniciar
  // lo editado si el estado se recarga con la misma sesión (p. ej. al volver a la app).
  const pendingKey = pending ? `${pending.a}:${pending.s}:${pending.e}` : '';
  useEffect(() => {
    const dlg = ref.current!;
    if (pending) {
      setDuration(pending.e - pending.s);
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [pendingKey]);

  const onField = (key: 'h' | 'm', value: string) => {
    const next = { ...fields, [key]: value };
    setFields(next);
    setDur(((+next.h || 0) * 60 + (+next.m || 0)) * MIN);
  };

  const activity = pending ? activityById(pending.a) : undefined;
  const session = pending ? editedSession(pending, dur) : null;
  const day = session && (+startOfDay(new Date(session.s)) === +startOfDay(new Date()) ? t.today
    : capitalize(new Date(session.s).toLocaleDateString(t.locale, { weekday: 'short', day: 'numeric', month: 'short' })));

  return (
    // Hay que elegir Guardar o Descartar: no se cierra con Escape
    <dialog ref={ref} className="sheet" aria-labelledby="confirm-name" onCancel={e => e.preventDefault()}
            style={{ '--c': activity?.color } as CSSProperties}>
      {pending && session && activity && <>
        <div className="sheet-head">
          <span className="icon">{activity.icon}</span>
          <div>
            <h2 id="confirm-name">{t.activities[activity.id]}</h2>
            <p className="muted">{day}, {fmtHour(session.s, t.locale)} – {fmtHour(session.e, t.locale)}</p>
          </div>
        </div>
        <p className="sheet-q">{t.confirm.question}</p>
        <div className="dur-edit">
          <button type="button" className="step" aria-label={t.confirm.minus5}
                  onClick={() => setDuration(Math.round(dur / MIN - 5) * MIN)}>−5</button>
          <label>
            <input type="number" min="0" inputMode="numeric" aria-label={t.confirm.hours}
                   value={fields.h} onChange={e => onField('h', e.target.value)} /> {t.confirm.h}
          </label>
          <label>
            <input type="number" min="0" max="59" inputMode="numeric" aria-label={t.confirm.minutes}
                   value={fields.m} onChange={e => onField('m', e.target.value)} /> {t.confirm.min}
          </label>
          <button type="button" className="step" aria-label={t.confirm.plus5}
                  onClick={() => setDuration(Math.round(dur / MIN + 5) * MIN)}>+5</button>
        </div>
        <div className="sheet-actions">
          <button type="button" className="btn"
                  onClick={() => { if (confirm(t.confirm.discardConfirm)) onDiscard(); }}>
            {t.confirm.discard}
          </button>
          <button type="button" className="btn primary" disabled={dur < 1000} onClick={() => onSave(session)}>
            {t.confirm.save}
          </button>
        </div>
      </>}
    </dialog>
  );
}
