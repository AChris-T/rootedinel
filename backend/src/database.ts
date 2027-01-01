import { mkdirSync } from 'node:fs';
import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationShutdown,
} from '@nestjs/common';
import pg from 'pg';
import { CONFIG, type Config } from './config.js';
import { SCHEMA } from './schema.js';
import { firstPhotos, firstStory } from './site/first-content.js';

export type Query = <T = Record<string, unknown>>(
  sql: string,
  values?: unknown[],
) => Promise<T[]>;

type Connection = {
  query: Query;
  transaction: <T>(work: (query: Query) => Promise<T>) => Promise<T>;
  close: () => Promise<void>;
};

function postgres(connectionString: string): Connection {
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString);
  const pool = new pg.Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 15_000,
    // Encrypted. Supabase signs its certificates itself, so they can't be checked against public authorities.
    ssl: local ? undefined : { rejectUnauthorized: false },
  });
  // Without this, a dropped idle connection would stop the whole server.
  pool.on('error', (error) => new Logger('Database').warn(error.message));
  const on =
    (client: pg.Pool | pg.PoolClient): Query =>
    async <T>(sql: string, values?: unknown[]) =>
      (await client.query(sql, values)).rows as T[];
  return {
    query: on(pool),
    async transaction(work) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await work(on(client));
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw error;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

/** Postgres running inside this process, for development and tests. */
async function embedded(dataDir: string | null): Promise<Connection> {
  const { PGlite } = await import('@electric-sql/pglite');
  if (dataDir) mkdirSync(dataDir, { recursive: true });
  const db = await PGlite.create(dataDir ? `${dataDir}/database` : undefined);
  return {
    query: async <T>(sql: string, values?: unknown[]) =>
      (await db.query(sql, values)).rows as T[],
    transaction: (work) =>
      db.transaction((tx) =>
        work(
          async <T>(sql: string, values?: unknown[]) =>
            (await tx.query(sql, values)).rows as T[],
        ),
      ),
    close: () => db.close(),
  };
}

@Injectable()
export class Database implements OnApplicationShutdown {
  private connection: Connection;

  constructor(@Inject(CONFIG) private readonly config: Config) {}

  /** Connects, creates any missing tables, and fills in the first story and photos once. */
  async start() {
    const { databaseUrl, dataDir } = this.config;
    this.connection = databaseUrl
      ? postgres(databaseUrl)
      : await embedded(dataDir);
    await this.transaction(async (query) => {
      // Two servers starting together must not both create the tables.
      await query('SELECT pg_advisory_xact_lock(270227)');
      for (const statement of SCHEMA) await query(statement);
      const isNew = await query(
        'INSERT INTO story (id, text, reference) VALUES (1, $1, $2) ON CONFLICT (id) DO NOTHING RETURNING id',
        [firstStory.text, firstStory.reference],
      );
      if (!isNew.length) return;
      for (const [
        position,
        { src, alt, width, height },
      ] of firstPhotos.entries()) {
        await query(
          'INSERT INTO photos (src, alt, width, height, position) VALUES ($1, $2, $3, $4, $5)',
          [src, alt, width, height, position],
        );
      }
    });
    return this;
  }

  readonly query: Query = (sql, values) => this.connection.query(sql, values);

  transaction<T>(work: (query: Query) => Promise<T>) {
    return this.connection.transaction(work);
  }

  onApplicationShutdown() {
    return this.connection.close();
  }
}

export const isDuplicate = (error: unknown) =>
  (error as { code?: string } | null)?.code === '23505';
