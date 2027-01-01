import { randomBytes } from 'node:crypto';

export type Config = {
  production: boolean;
  adminPassword: string;
  sessionSecret: string;
  databaseUrl?: string;
  supabase?: { url: string; key: string };
  mail?: { key: string; from: string };
  /** Where local development keeps its database and photos; null keeps them in memory. */
  dataDir: string | null;
};

export const CONFIG = Symbol('CONFIG');

/** Reads the settings, and refuses to start a live server that is missing any. */
export function readConfig(env: NodeJS.ProcessEnv): Config {
  const production = env.NODE_ENV === 'production' || Boolean(env.RENDER);
  const get = (name: string) => env[name]?.trim() || undefined;

  if (production) {
    const problems = [
      'DATABASE_URL',
      'SUPABASE_URL',
      'SUPABASE_SECRET_KEY',
      'ADMIN_PASSWORD',
      'SESSION_SECRET',
    ]
      .filter((name) => !get(name))
      .map((name) => `${name} is missing`);
    if ((get('ADMIN_PASSWORD') ?? '').length < 12)
      problems.push('ADMIN_PASSWORD needs at least 12 characters');
    if ((get('SESSION_SECRET') ?? '').length < 32)
      problems.push('SESSION_SECRET needs at least 32 characters');
    if (problems.length)
      throw new Error(`Can't start. ${problems.join('; ')}.`);
  }

  const url = get('SUPABASE_URL');
  const key = get('SUPABASE_SECRET_KEY');
  const mailKey = get('RESEND_API_KEY');
  const from = get('MAIL_FROM');
  return {
    production,
    adminPassword: get('ADMIN_PASSWORD') ?? 'rooted-in-el',
    sessionSecret: get('SESSION_SECRET') ?? randomBytes(32).toString('hex'),
    databaseUrl: get('DATABASE_URL'),
    supabase: url && key ? { url, key } : undefined,
    mail: mailKey && from ? { key: mailKey, from } : undefined,
    dataDir: env.DATA_DIR === 'memory' ? null : '.data',
  };
}
