import {
  BadGatewayException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CONFIG, type Config } from '../config.js';

type Invitation = {
  fullName: string;
  email: string;
  code: string;
  picture: { buffer: Buffer; type: string; extension: string };
};

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(@Inject(CONFIG) private readonly config: Config) {}

  get ready() {
    return Boolean(this.config.mail);
  }

  /** Emails a guest their invitation card, shown in the message and attached. */
  async sendInvitation({ fullName, email, code, picture }: Invitation) {
    const { mail } = this.config;
    if (!mail) throw new ServiceUnavailableException("Email isn't set up yet.");
    const lines = [
      'Oluwaferanmi and Oluwatimilehin would love you to celebrate their wedding with them on Saturday, 27 February 2027, at Sambeatz Hotel, 1-6, Tony Igbaroola Close, Omi Asoro, Imo, Ilesa, Osun State.',
      `Your invitation is attached. Please show its QR code, or the code ${code}, at the entrance. It admits one person, once, so keep it to yourself.`,
    ];
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mail.key}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        from: mail.from,
        to: [email],
        subject: "Your invitation to Oluwaferanmi and Oluwatimilehin's wedding",
        text: [`Dear ${fullName},`, ...lines, "#RootedinEl'27"].join('\n\n'),
        html: `<div style="max-width:560px;margin:auto;font:16px/1.6 Arial,sans-serif;color:#0f2266">
<p>Dear ${escape(fullName)},</p>${lines.map((line) => `<p>${line}</p>`).join('')}
<img src="cid:invitation" alt="Your invitation card, with code ${code}" width="560" style="width:100%;height:auto">
<p>#RootedinEl&#39;27</p></div>`,
        attachments: [
          {
            filename: `Wedding invitation.${picture.extension}`,
            content: picture.buffer.toString('base64'),
            content_type: picture.type,
            content_id: 'invitation',
          },
        ],
      }),
    }).catch((error: Error) => error);
    if (response instanceof Error || !response.ok) {
      this.logger.error(
        `Resend: ${response instanceof Error ? response.message : await response.text()}`,
      );
      throw new BadGatewayException("The email couldn't be sent.");
    }
  }
}
