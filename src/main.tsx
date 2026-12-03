import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import AppPage from './app/AppPage';
import DocsPage from './docs/DocsPage';
import SdkPage from './pages/SdkPage';
import GovernancePage from './pages/GovernancePage';
import BlogPage from './pages/BlogPage';

// iOS Safari ignores user-scalable=no; block its pinch gestures directly
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
}

const path = window.location.pathname;
const Page = path.startsWith('/app')
  ? AppPage
  : path.startsWith('/docs')
    ? DocsPage
    : path.startsWith('/sdk')
      ? SdkPage
      : path.startsWith('/governance')
        ? GovernancePage
        : path.startsWith('/blog')
          ? BlogPage
          : App;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
