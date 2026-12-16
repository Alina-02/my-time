import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { I18nProvider } from './i18n';
import { isNative } from './native/widgets';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
);

navigator.storage?.persist?.();

// El service worker solo existe en la versión compilada (npm run build), y la app de Android
// no lo necesita: ya lleva todos los archivos dentro
if (import.meta.env.PROD && !isNative && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
