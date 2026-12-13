import { FundUsageList } from './components/FundUsageList';
import { TotalDonated } from './components/TotalDonated';
import { TransactionList } from './components/TransactionList';

/** Composición por defecto del tablero público; la interfaz final puede ordenar estas piezas a su gusto. */
export function PublicDashboard() {
  return (
    <main className="public-dashboard">
      <TotalDonated />
      <FundUsageList />
      <TransactionList />
    </main>
  );
}
