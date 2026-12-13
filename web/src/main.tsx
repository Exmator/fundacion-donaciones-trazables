import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { adminApis, publicApi } from './dashboards-setup';
import { DashboardsProvider } from './features/dashboards';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DashboardsProvider publicApi={publicApi} admin={adminApis}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </DashboardsProvider>
  </StrictMode>,
);
