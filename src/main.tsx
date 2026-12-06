import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { installDevMock } from './tg/devMock';

if (import.meta.env.DEV && !window.Telegram?.WebApp?.initData) installDevMock();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
