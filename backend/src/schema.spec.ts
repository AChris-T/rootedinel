import { PGlite } from '@electric-sql/pglite';
import { SCHEMA } from './schema.js';

it('moves an older guest list from phones to emails without losing anyone', async () => {
  const db = await PGlite.create();
  await db.exec(
    SCHEMA[0].replace(
      'phone text NOT NULL,',
      'phone text NOT NULL, phone_key text NOT NULL UNIQUE,',
    ),
  );
  await db.exec(`INSERT INTO guests (full_name, phone, phone_key, email, invited_by, relationship, registered_at) VALUES
    ('Second', '2', '2', 'ADA@example.com', 'x', 'x', '2027-01-02'),
    ('First', '1', '1', 'ada@example.com', 'x', 'x', '2027-01-01'),
    ('No email', '3', '3', '', 'x', 'x', '2027-01-03')`);
  // Every start runs the whole list again.
  for (const statement of [...SCHEMA, ...SCHEMA]) await db.query(statement);
  const { rows } = await db.query(
    'SELECT full_name, email_key FROM guests ORDER BY registered_at',
  );
  expect(rows).toEqual([
    { full_name: 'First', email_key: 'ada@example.com' },
    { full_name: 'Second', email_key: null },
    { full_name: 'No email', email_key: null },
  ]);
  await db.close();
}, 60_000);
