// Polices limitées aux alphabets utilisés (latin et arabe) pour alléger le chargement.
import '@fontsource/amiri/arabic-400.css';
import '@fontsource/amiri/latin-400.css';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import '@fontsource/source-sans-3/latin-700.css';
import '@fontsource/source-sans-3/latin-ext-400.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { startServiceWorker } from './app/pwa';
import { startTheme } from './features/theme/applyTheme';
import { startRiwaya } from './features/reading/applyRiwaya';
import { requestPersistentStorage } from './features/backup/persistentStorage';
import './styles/tokens.css';
import './styles/base.css';
import './shared/ui/ui.css';

startTheme();
startRiwaya();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

void startServiceWorker();
void requestPersistentStorage();

