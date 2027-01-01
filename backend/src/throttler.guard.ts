import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/** Counts requests per visitor. The website forwards them, so the visitor is the first address in the header. */
@Injectable()
export class VisitorThrottlerGuard extends ThrottlerGuard {
  protected override getTracker(req: {
    headers: Record<string, string | undefined>;
    ip: string;
  }) {
    return Promise.resolve(
      req.headers['x-forwarded-for']?.split(',')[0].trim() || req.ip,
    );
  }
}
