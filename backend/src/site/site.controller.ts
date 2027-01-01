import { Controller, Get } from '@nestjs/common';
import { Database } from '../database.js';
import { SiteService } from './site.service.js';

@Controller()
export class SiteController {
  constructor(
    private readonly site: SiteService,
    private readonly db: Database,
  ) {}

  @Get('site')
  content() {
    return this.site.site();
  }

  /** Also touches the database, so pinging this keeps a free Supabase project awake. */
  @Get('health')
  async health() {
    await this.db.query('SELECT 1');
    return { ok: true };
  }
}
