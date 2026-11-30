import { useEffect } from 'react';
import { useI18n } from '../i18n';

export interface ToastData {
  text: string;
  onUndo: () => void;
}

// Aviso con "Deshacer" que desaparece a los 5 s
export function Toast({ toast, onClose }: { toast: ToastData | null; onClose: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  const { t } = useI18n();
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <span>{toast.text}</span>
      <button onClick={() => { toast.onUndo(); onClose(); }}>{t.confirm.undo}</button>
    </div>
  );
}
