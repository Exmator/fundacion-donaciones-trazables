import { useEffect, useState } from 'react';
import { getCertificate, sendCertificate, type CertificateInfo } from './api';

const ATTEMPTS = 20;
const EVERY_MS = 2000;

/** HU-07 y HU-08: el certificado se genera y envía solo; aquí se sigue su estado. */
export function CertificateNotice({ donationId }: { donationId: string }) {
  const [certificate, setCertificate] = useState<CertificateInfo>();
  const [gaveUp, setGaveUp] = useState(false);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    async function check(attempt: number) {
      const found = await getCertificate(donationId).catch(() => null);
      if (cancelled) return;
      if (found && found.status !== 'NO_GENERADO') setCertificate(found);
      if (found?.status === 'ENVIADO' || found?.status === 'FALLIDO') return;
      if (attempt >= ATTEMPTS) return setGaveUp(true);
      timer = setTimeout(() => void check(attempt + 1), EVERY_MS);
    }
    void check(1);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [donationId]);

  async function retry() {
    setRetrying(true);
    const result = await sendCertificate(donationId).catch(() => undefined);
    if (result) setCertificate(result);
    setRetrying(false);
  }

  // En cuanto tiene número, el PDF ya existe y se puede bajar (HU-09).
  const download = certificate?.number && (
    <a href={`/api/donations/${donationId}/certificate`} download>Descargar certificado</a>
  );
  if (certificate?.status === 'ENVIADO') {
    return (
      <p role="status">
        Tu certificado {certificate.number} está listo. {download}
      </p>
    );
  }
  if (certificate?.status === 'FALLIDO') {
    return (
      <p role="alert">
        No pudimos enviar el certificado {certificate.number} a tu correo. {download}{' '}
        <button type="button" className="secondary" disabled={retrying} onClick={retry}>
          {retrying ? 'Enviando…' : 'Reintentar envío'}
        </button>
      </p>
    );
  }
  if (gaveUp) return <p role="status">Tu certificado está tardando; te llegará al correo en cuanto sea posible.</p>;
  return (
    <p role="status">
      {certificate ? 'Enviando tu certificado…' : 'Generando tu certificado…'} {download}
    </p>
  );
}
