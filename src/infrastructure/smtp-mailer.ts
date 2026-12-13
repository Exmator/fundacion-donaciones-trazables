import nodemailer from 'nodemailer';
import type { Mailer, MailMessage } from '../application/ports';

export interface SmtpSettings {
  host: string;
  port: number;
  user?: string;
  pass?: string;
  from: string;
}

/** Sirve para Mailpit, Ethereal, Google Workspace, Outlook o cualquier otro SMTP. */
export class SmtpMailer implements Mailer {
  private readonly transport;

  constructor(private readonly settings: SmtpSettings) {
    const { host, port, user, pass } = settings;
    this.transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      // Con usuario y contraseña se exige cifrado.
      requireTLS: Boolean(user) && port !== 465,
      auth: user ? { user, pass } : undefined,
      connectionTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }

  async send({ to, subject, text, attachments }: MailMessage): Promise<{ ok: boolean; detail?: string }> {
    try {
      await this.transport.sendMail({
        from: this.settings.from,
        to,
        subject,
        text,
        attachments: attachments.map(({ filename, content }) => ({ filename, content: Buffer.from(content) })),
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, detail: error instanceof Error ? error.message : String(error) };
    }
  }
}
