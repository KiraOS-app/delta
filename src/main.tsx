import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import AppPage from './app/AppPage';
import DocsPage from './docs/DocsPage';
import SdkPage from './pages/SdkPage';
import GovernancePage from './pages/GovernancePage';
import BlogPage from './pages/BlogPage';
import LegalPage from './pages/LegalPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminPage from './pages/AdminPage';
import EcosystemPage from './pages/EcosystemPage';
import EconomicsPage from './pages/EconomicsPage';

// iOS Safari ignores user-scalable=no; block its pinch gestures directly
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
}

const path = window.location.pathname;
const first = path.split('/')[1] ?? '';
const Page =
  path === '/' || path === ''
    ? App
    : first === 'app'
      ? AppPage
      : first === 'docs'
        ? DocsPage
        : first === 'sdk'
          ? SdkPage
          : first === 'governance'
            ? GovernancePage
            : first === 'blog'
              ? BlogPage
              : first === 'terms'
                ? () => <LegalPage page="terms" />
                : first === 'privacy'
                  ? () => <LegalPage page="privacy" />
                  : first === 'risk'
                    ? () => <LegalPage page="risk" />
                    : first === 'ecosystem'
                      ? EcosystemPage
                      : first === 'economics'
                        ? EconomicsPage
                        : first === 'admin'
                      ? AdminPage
                      : NotFoundPage;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
