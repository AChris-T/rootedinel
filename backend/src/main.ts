import { existsSync } from 'node:fs';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { CONFIG, type Config } from './config.js';
import { setup } from './setup.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const app = setup(await NestFactory.create<NestExpressApplication>(AppModule));
await app.listen(process.env.PORT ?? 4000);

const { databaseUrl, supabase, mail, production } = app.get<Config>(CONFIG);
const logger = new Logger('RootedinEl');
logger.log(`Running at ${await app.getUrl()}`);
if (!databaseUrl)
  logger.warn(
    'No DATABASE_URL: guests are saved only on this computer, in .data',
  );
if (!supabase)
  logger.warn(
    'No Supabase keys: uploaded photos are saved only on this computer',
  );
if (!mail)
  logger.warn('No Resend key or MAIL_FROM: invitations will not be emailed');
if (!production && !process.env.ADMIN_PASSWORD)
  logger.warn('Admin password for development: rooted-in-el');
