import {
  Body,
  Controller,
  HttpCode,
  Inject,
  Post,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsString, MaxLength } from 'class-validator';
import type { CookieOptions, Response } from 'express';
import { CONFIG, type Config } from '../config.js';
import { VisitorThrottlerGuard } from '../throttler.guard.js';
import { COOKIE, SESSION_HOURS, SessionService } from './session.js';

class LoginDto {
  @IsString()
  @MaxLength(200)
  password: string;
}

@Controller('admin')
export class LoginController {
  private readonly cookie: CookieOptions;

  constructor(
    private readonly sessions: SessionService,
    @Inject(CONFIG) config: Config,
  ) {
    this.cookie = {
      httpOnly: true,
      sameSite: 'strict',
      secure: config.production,
      path: '/api/admin',
    };
  }

  @Post('login')
  @HttpCode(204)
  @UseGuards(VisitorThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 900_000 } })
  login(
    @Body() { password }: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    if (!this.sessions.passwordMatches(password))
      throw new UnauthorizedException("That password isn't right.");
    response.cookie(COOKIE, this.sessions.create(), {
      ...this.cookie,
      maxAge: SESSION_HOURS * 3_600_000,
    });
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(COOKIE, this.cookie);
  }
}
