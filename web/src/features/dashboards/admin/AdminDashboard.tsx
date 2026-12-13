import type { ReactNode } from 'react';
import { DonationsTable } from './components/DonationsTable';
import { DonorsTable } from './components/DonorsTable';
import { ProjectSummaryTable } from './components/ProjectSummaryTable';
import { ProjectsManager } from './components/ProjectsManager';
import { RequireAdmin } from './components/RequireAdmin';

/** Composición por defecto del tablero privado. `loginFallback` suele ser <Navigate to="/admin/login" replace />. */
export function AdminDashboard({ loginFallback }: { loginFallback: ReactNode }) {
  return (
    <RequireAdmin fallback={loginFallback}>
      <main className="admin-dashboard">
        <ProjectSummaryTable />
        <DonationsTable />
        <DonorsTable />
        <ProjectsManager />
      </main>
    </RequireAdmin>
  );
}
