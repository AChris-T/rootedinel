import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { VisitorThrottlerGuard } from '../throttler.guard.js';
import { RegisterDto } from './guests.dto.js';
import { GuestsService } from './guests.service.js';

@Controller('registrations')
export class RegistrationsController {
  constructor(private readonly guests: GuestsService) {}

  // Generous, because phones on one mobile network can share an address.
  @Post()
  @UseGuards(VisitorThrottlerGuard)
  @Throttle({ default: { limit: 60, ttl: 3_600_000 } })
  async register(@Body() form: RegisterDto) {
    await this.guests.register(form);
    return { registered: true };
  }
}
