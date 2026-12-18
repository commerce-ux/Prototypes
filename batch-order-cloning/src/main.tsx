import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/open-sans';
import '@cimpress-ui/react/styles.css';
import './prototype.css';
import App from './App';
import { StoreProvider } from './store';

if (!window.location.hash) window.location.hash = '#/quotes/q-main';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);
