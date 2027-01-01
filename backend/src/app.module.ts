import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AdminController } from './admin/admin.controller.js';
import { LoginController } from './admin/login.controller.js';
import { AdminGuard, SessionService } from './admin/session.js';
import { CONFIG, type Config, readConfig } from './config.js';
import { Database } from './database.js';
import { GuestsService } from './guests/guests.service.js';
import { RegistrationsController } from './guests/registrations.controller.js';
import { MailService } from './mail/mail.service.js';
import { SiteController } from './site/site.controller.js';
import { SiteService } from './site/site.service.js';
import { PhotoStorage } from './storage/photo-storage.js';

@Module({
  imports: [ThrottlerModule.forRoot([{ limit: 60, ttl: 60_000 }])],
  controllers: [
    SiteController,
    RegistrationsController,
    LoginController,
    AdminController,
  ],
  providers: [
    { provide: CONFIG, useFactory: () => readConfig(process.env) },
    {
      provide: Database,
      inject: [CONFIG],
      useFactory: (config: Config) => new Database(config).start(),
    },
    {
      provide: PhotoStorage,
      inject: [CONFIG],
      useFactory: async (config: Config) => {
        const storage = new PhotoStorage(config);
        await storage.start();
        return storage;
      },
    },
    GuestsService,
    SiteService,
    MailService,
    SessionService,
    AdminGuard,
  ],
})
export class AppModule {}
