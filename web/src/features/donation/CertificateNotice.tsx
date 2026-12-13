import { useEffect, useState } from 'react';
import { getCertificate, type CertificateInfo } from './api';

const ATTEMPTS = 20;
const EVERY_MS = 2000;

/** HU-07: el certificado se genera solo; aquí se consulta hasta que esté listo. */
export function CertificateNotice({ donationId }: { donationId: string }) {
  const [certificate, setCertificate] = useState<CertificateInfo>();
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    async function check(attempt: number) {
      const found = await getCertificate(donationId).catch(() => null);
      if (cancelled) return;
      if (found && found.status !== 'NO_GENERADO') return setCertificate(found);
      if (attempt >= ATTEMPTS) return setGaveUp(true);
      timer = setTimeout(() => void check(attempt + 1), EVERY_MS);
    }
    void check(1);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [donationId]);

  if (certificate) return <p role="status">Certificado {certificate.number} generado.</p>;
  return (
    <p role="status">
      {gaveUp ? 'Tu certificado está tardando; lo generaremos en cuanto sea posible.' : 'Generando tu certificado…'}
    </p>
  );
}
