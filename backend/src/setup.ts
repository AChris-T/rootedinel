import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { CONFIG, type Config } from './config.js';
import { PhotoStorage } from './storage/photo-storage.js';

/** Settings shared by the real server and the tests. */
export function setup(app: NestExpressApplication) {
  app.setGlobalPrefix('api');
  app.disable('x-powered-by');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.use((_: Request, response: Response, next: NextFunction) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });
  if (!app.get<Config>(CONFIG).supabase) {
    app.useStaticAssets(app.get(PhotoStorage).folder, {
      prefix: '/api/uploads/',
    });
  }
  app.enableShutdownHooks();
  return app;
}
