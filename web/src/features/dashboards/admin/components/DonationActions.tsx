import type { AdminDonationDto } from '../../shared/dto/donation.dto';
import { canMarkReceived, canReject, canResendCertificate, canUnconfirm } from '../model/donation-rules';

interface DonationActionsProps {
  donation: AdminDonationDto;
  busy?: boolean;
  onMarkReceived: () => void;
  onUnconfirm: () => void;
  onReject: () => void;
  onResendCertificate: () => void;
}

/** Muestra solo las acciones que las reglas permiten para el estado actual de la donación. */
export function DonationActions({
  donation,
  busy = false,
  onMarkReceived,
  onUnconfirm,
  onReject,
  onResendCertificate,
}: DonationActionsProps) {
  return (
    <div className="donation-actions">
      {canMarkReceived(donation) && (
        <button type="button" disabled={busy} onClick={onMarkReceived}>Marcar recibida</button>
      )}
      {canUnconfirm(donation) && (
        <button type="button" disabled={busy} onClick={onUnconfirm}>Desconfirmar</button>
      )}
      {canReject(donation) && (
        <button type="button" disabled={busy} onClick={onReject}>Rechazar</button>
      )}
      {canResendCertificate(donation) && (
        <button type="button" disabled={busy} onClick={onResendCertificate}>Reenviar certificado</button>
      )}
    </div>
  );
}
