import { useState } from 'react';
import { explorerTxUrl, shortenHash, shortenWallet } from '../dashboards/shared/format/text';
import { confirmDonation, rejectDonation, type CreatedDonation, type PublicDonation } from './api';
import { CertificateNotice } from './CertificateNotice';
import { signPayment } from './freighter';
import { createPaymentFlow } from './payment-flow';

export function PaymentStep({ donation, onRestart }: { donation: CreatedDonation; onRestart: () => void }) {
  const [flow] = useState(() =>
    createPaymentFlow({
      sign: () => signPayment(donation),
      confirm: (txHash) => confirmDonation(donation.id, txHash),
      reject: () => rejectDonation(donation.id),
      now: Date.now,
    }),
  );
  const [result, setResult] = useState<PublicDonation>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<PublicDonation>) {
    setBusy(true);
    setError('');
    try {
      setResult(await action());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo completar el pago.');
    } finally {
      setBusy(false);
    }
  }

  const restart = (
    <button type="button" className="secondary" onClick={onRestart}>
      Hacer otra donación
    </button>
  );

  if (result?.status === 'RECIBIDA' && result.txHash) {
    return (
      <main className="donation">
        <h1>¡Gracias por tu donación!</h1>
        <p>
          Recibimos <strong>{result.amountXlm} XLM</strong> con el código memo <code>{result.memoCode}</code>.
        </p>
        <p>
          Transacción:{' '}
          <a href={explorerTxUrl(result.txHash)} target="_blank" rel="noreferrer">
            {shortenHash(result.txHash)}
          </a>
        </p>
        <CertificateNotice donationId={result.id} />
        {restart}
      </main>
    );
  }

  if (result?.status === 'RECHAZADA') {
    return (
      <main className="donation">
        <h1>Donación cancelada</h1>
        <p>No se hizo ningún cobro. Puedes donar cuando quieras.</p>
        {restart}
      </main>
    );
  }

  return (
    <main className="donation">
      <h1>Confirma tu donación</h1>
      <p>
        <strong>{donation.amountXlm} XLM</strong> para la cuenta{' '}
        <code>{shortenWallet(donation.payment.destination)}</code>, con el código memo {' '}
        <code>{donation.memoCode}</code>.
      </p>
      {error && (
        <p role="alert" className="field__error">
          {error} Tu donación sigue pendiente.
        </p>
      )}
      <div className="actions">
        <button type="button" disabled={busy} onClick={() => run(() => flow.pay())}>
          {busy ? 'Procesando…' : error ? 'Reintentar' : 'Pagar con Freighter'}
        </button>
        {!flow.hasSentPayment() && (
          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={() => run(() => rejectDonation(donation.id))}
          >
            No deseo donar
          </button>
        )}
      </div>
    </main>
  );
}
