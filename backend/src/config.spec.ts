import { readConfig } from './config.js';

const live = {
  NODE_ENV: 'production',
  DATABASE_URL: 'postgres://x',
  SUPABASE_URL: 'https://x.supabase.co',
  SUPABASE_SECRET_KEY: 'key',
  ADMIN_PASSWORD: 'a long password',
  SESSION_SECRET: 'x'.repeat(32),
};

describe('readConfig', () => {
  it('needs no settings on a developer computer', () => {
    expect(readConfig({})).toMatchObject({
      production: false,
      databaseUrl: undefined,
      mail: undefined,
    });
  });

  it('starts a live server once everything is set, with or without email', () => {
    expect(readConfig(live)).toMatchObject({
      production: true,
      mail: undefined,
    });
    expect(
      readConfig({ ...live, RESEND_API_KEY: 'r', MAIL_FROM: 'a@b.co' }).mail,
    ).toEqual({ key: 'r', from: 'a@b.co' });
  });

  it.each([
    'DATABASE_URL',
    'SUPABASE_URL',
    'SUPABASE_SECRET_KEY',
    'ADMIN_PASSWORD',
    'SESSION_SECRET',
  ])('refuses to start a live server without %s', (name) =>
    expect(() => readConfig({ ...live, [name]: ' ' })).toThrow(name),
  );

  it('refuses a short password on a live server', () => {
    expect(() => readConfig({ ...live, ADMIN_PASSWORD: 'wedding' })).toThrow(
      '12 characters',
    );
  });
});
