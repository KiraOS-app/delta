import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import AppPage from './app/AppPage';
import DocsPage from './docs/DocsPage';

const path = window.location.pathname;
const Page = path.startsWith('/app') ? AppPage : path.startsWith('/docs') ? DocsPage : App;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
