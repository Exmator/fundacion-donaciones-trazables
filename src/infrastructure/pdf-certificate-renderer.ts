import PDFDocument from 'pdfkit';
import type { CertificateRenderer } from '../application/ports';
import type { CertificateContent } from '../domain/certificate';

export class PdfCertificateRenderer implements CertificateRenderer {
  render(content: CertificateContent): Promise<Uint8Array> {
    const doc = new PDFDocument({ size: 'A4', margin: 56, info: { Title: `${content.title} ${content.number}` } });
    const chunks: Buffer[] = [];
    const done = new Promise<Uint8Array>((resolve, reject) => {
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
    });

    doc.font('Helvetica-Bold').fontSize(20).text(content.title, { align: 'center' });
    doc.font('Helvetica').fontSize(11).text(`N.º ${content.number}`, { align: 'center' });
    doc.fillColor('#b00020').text(content.legend, { align: 'center' }).fillColor('black');

    for (const section of content.sections) {
      doc.moveDown().font('Helvetica-Bold').fontSize(12).text(section.heading, 56);
      doc.moveDown(0.3).fontSize(10);
      for (const [label, value] of section.rows) {
        const top = doc.y;
        doc.font('Helvetica-Bold').text(label, 56, top, { width: 150 });
        const labelBottom = doc.y;
        doc.font('Helvetica').text(value, 216, top, { width: 323 });
        doc.y = Math.max(doc.y, labelBottom) + 2;
      }
    }

    const signatureTop = doc.y + 48;
    content.signatures.forEach(({ name, role }, index) => {
      const x = 56 + index * 260;
      doc.moveTo(x, signatureTop).lineTo(x + 210, signatureTop).stroke();
      doc.font('Helvetica-Bold').text(name, x, signatureTop + 6, { width: 210 });
      doc.font('Helvetica').text(role, x, doc.y, { width: 210 });
    });

    doc.end();
    return done;
  }
}
