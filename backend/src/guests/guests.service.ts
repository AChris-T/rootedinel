import { randomInt } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Database, isDuplicate } from '../database.js';
import type { RegisterDto, StatusDto } from './guests.dto.js';

export type Guest = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  invitedBy: string;
  relationship: string;
  message: string;
  status: StatusDto['status'];
  /** Unique invitation code, issued on first approval and kept from then on. */
  code: string | null;
  registeredAt: Date;
  invitationSentAt: Date | null;
  checkedInAt: Date | null;
};

const COLUMNS = `id, full_name AS "fullName", phone, email, invited_by AS "invitedBy", relationship, message, status, code,
  registered_at AS "registeredAt", invitation_sent_at AS "invitationSentAt", checked_in_at AS "checkedInAt"`;

// Letters and digits that can't be mistaken for one another when read aloud.
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () =>
  `REL27-${Array.from({ length: 6 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join('')}`;

@Injectable()
export class GuestsService {
  constructor(private readonly db: Database) {}

  async register(form: RegisterDto) {
    try {
      const [guest] = await this.db.query<Guest>(
        `INSERT INTO guests (full_name, phone, email, email_key, invited_by, relationship, message)
         VALUES ($1, $2, $3, lower($3), $4, $5, $6) RETURNING ${COLUMNS}`,
        [
          form.fullName,
          form.phone,
          form.email,
          form.invitedBy,
          form.relationship,
          form.message,
        ],
      );
      return guest;
    } catch (error) {
      if (isDuplicate(error))
        throw new ConflictException(
          'This email address is already registered.',
        );
      throw error;
    }
  }

  list() {
    return this.db.query<Guest>(
      `SELECT ${COLUMNS} FROM guests ORDER BY registered_at DESC, id`,
    );
  }

  async get(id: string) {
    const [guest] = await this.db.query<Guest>(
      `SELECT ${COLUMNS} FROM guests WHERE id = $1`,
      [id],
    );
    if (!guest) throw new NotFoundException('That guest no longer exists.');
    return guest;
  }

  async setStatus(
    id: string,
    status: Guest['status'],
    tries = 5,
  ): Promise<Guest> {
    try {
      const [guest] = await this.db.query<Guest>(
        `UPDATE guests SET status = $2, code = CASE WHEN $2 = 'approved' THEN COALESCE(code, $3) ELSE code END
         WHERE id = $1 AND (checked_in_at IS NULL OR $2 = 'approved') RETURNING ${COLUMNS}`,
        [id, status, newCode()],
      );
      if (guest) return guest;
    } catch (error) {
      // Another guest already has that code: draw again.
      if (isDuplicate(error) && tries > 1)
        return this.setStatus(id, status, tries - 1);
      throw error;
    }
    await this.get(id);
    throw new ConflictException('This guest has already checked in.');
  }

  async markInvitationSent(id: string) {
    const [guest] = await this.db.query<Guest>(
      `UPDATE guests SET invitation_sent_at = now() WHERE id = $1 RETURNING ${COLUMNS}`,
      [id],
    );
    return guest;
  }

  /** One statement both checks and marks the code, so two doors can't admit it at once. */
  async checkIn(typed: string) {
    const upper = typed.toUpperCase();
    const code = upper.startsWith('REL27-') ? upper : `REL27-${upper}`;
    const [admitted] = await this.db.query<Guest>(
      `UPDATE guests SET checked_in_at = now()
       WHERE code = $1 AND status = 'approved' AND checked_in_at IS NULL RETURNING ${COLUMNS}`,
      [code],
    );
    if (admitted) return { result: 'admitted' as const, guest: admitted };
    const [used] = await this.db.query<Guest>(
      `SELECT ${COLUMNS} FROM guests WHERE code = $1 AND status = 'approved'`,
      [code],
    );
    return used
      ? { result: 'already-used' as const, guest: used }
      : { result: 'not-valid' as const };
  }
}
