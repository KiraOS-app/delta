import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import AppPage from './app/AppPage';

const isApp = window.location.pathname.startsWith('/app');

createRoot(document.getElementById('root')!).render(
  <StrictMode>{isApp ? <AppPage /> : <App />}</StrictMode>,
);
