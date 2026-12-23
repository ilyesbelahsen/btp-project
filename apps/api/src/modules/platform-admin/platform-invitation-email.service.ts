import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { TenantRole } from './dto/create-company-provisioning.dto';

export type InvitationEmailResult =
  | { status: 'SENT'; emailSentAt: Date }
  | { status: 'MANUAL'; activationUrl: string };

type InvitationEmail = {
  email: string;
  firstName: string;
  companyName: string;
  role: TenantRole;
  token: string;
};

const roleLabels: Record<TenantRole, string> = {
  PATRON: 'Patron',
  COMPTABLE: 'Comptable',
  CONDUCTEUR: 'Conducteur de travaux',
  OUVRIER: 'Ouvrier',
};

@Injectable()
export class PlatformInvitationEmailService {
  private readonly transporter: nodemailer.Transporter | null;
  private readonly sender: string | null;

  constructor(private readonly config: ConfigService) {
    const host = config.get<string>('SMTP_HOST')?.trim();
    const sender = config.get<string>('MAIL_FROM')?.trim();
    const username = config.get<string>('SMTP_USER')?.trim();
    const password = config.get<string>('SMTP_PASSWORD');
    const hasPartialAuthentication = Boolean(username) !== Boolean(password);

    this.sender = sender || null;
    this.transporter =
      host && sender && !hasPartialAuthentication
        ? nodemailer.createTransport({
            host,
            port: Number(config.get('SMTP_PORT', '587')),
            secure: config.get('SMTP_SECURE', 'false') === 'true',
            ...(username && password
              ? { auth: { user: username, pass: password } }
              : {}),
          })
        : null;
  }

  assertDeliveryAvailable(): void {
    if (
      process.env.NODE_ENV === 'production' &&
      (!this.transporter || !this.sender)
    ) {
      throw new ServiceUnavailableException(
        'Le service d’envoi des invitations n’est pas configuré',
      );
    }
  }

  async sendInvitation(
    invitation: InvitationEmail,
  ): Promise<InvitationEmailResult> {
    const activationUrl = this.createActivationUrl(invitation.token);
    if (!this.transporter || !this.sender) {
      if (process.env.NODE_ENV === 'production') {
        throw new ServiceUnavailableException(
          'Le service d’envoi des invitations n’est pas configuré',
        );
      }
      return { status: 'MANUAL', activationUrl };
    }

    await this.transporter.sendMail({
      from: this.sender,
      to: invitation.email,
      subject: `Invitation à rejoindre ${invitation.companyName} sur BTP Manager`,
      text: [
        `Bonjour ${invitation.firstName},`,
        '',
        `Vous êtes invité(e) à rejoindre ${invitation.companyName} en tant que ${roleLabels[invitation.role]}.`,
        '',
        `Pour activer votre compte, choisissez votre mot de passe via ce lien à usage unique :`,
        activationUrl,
        '',
        'Ce lien expire dans 48 heures. Si vous n’attendiez pas cette invitation, ignorez ce message.',
        '',
        'BTP Manager',
      ].join('\n'),
    });

    return { status: 'SENT', emailSentAt: new Date() };
  }

  private createActivationUrl(token: string): string {
    const baseUrl = this.config.get(
      'PUBLIC_WEB_URL',
      'http://localhost:3001',
    );
    const activationUrl = new URL('/activation-compte', baseUrl);
    activationUrl.searchParams.set('token', token);
    return activationUrl.toString();
  }
}
