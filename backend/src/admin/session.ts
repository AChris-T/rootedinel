import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { CONFIG, type Config } from '../config.js';

export const COOKIE = 'rooted_admin';
export const SESSION_HOURS = 24 * 7;

const same = (a: string, b: string) => {
  const digest = (text: string) => createHash('sha256').update(text).digest();
  return timingSafeEqual(digest(a), digest(b));
};

/** The login cookie holds its expiry time and a signature, so nothing needs storing. */
@Injectable()
export class SessionService {
  constructor(@Inject(CONFIG) private readonly config: Config) {}

  passwordMatches(password: string) {
    return same(password, this.config.adminPassword);
  }

  create() {
    const expires = String(Date.now() + SESSION_HOURS * 3_600_000);
    return `${expires}.${this.sign(expires)}`;
  }

  isValid(cookieHeader: string | undefined) {
    const value = cookieHeader
      ?.split(/;\s*/)
      .find((pair) => pair.startsWith(`${COOKIE}=`))
      ?.slice(COOKIE.length + 1);
    const [expires, signature] = value?.split('.') ?? [];
    return Boolean(
      expires &&
      signature &&
      same(signature, this.sign(expires)) &&
      Number(expires) > Date.now(),
    );
  }

  /** The password is part of the signature, so changing it logs everyone out. */
  private sign(expires: string) {
    return createHmac('sha256', this.config.sessionSecret)
      .update(`${expires}:${this.config.adminPassword}`)
      .digest('hex');
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly sessions: SessionService) {}

  canActivate(context: ExecutionContext) {
    const { headers } = context.switchToHttp().getRequest<Request>();
    if (!this.sessions.isValid(headers.cookie))
      throw new UnauthorizedException('Log in first.');
    return true;
  }
}
