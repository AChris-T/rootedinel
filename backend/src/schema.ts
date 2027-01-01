/**
 * Run in order at every start, so each statement must be safe to repeat.
 * Row level security with no policies shuts Supabase's public API out of these
 * tables; only this server, which connects as their owner, can read them.
 */
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS guests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name text NOT NULL,
    phone text NOT NULL,
    email text NOT NULL,
    invited_by text NOT NULL,
    relationship text NOT NULL,
    message text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
    code text UNIQUE,
    registered_at timestamptz NOT NULL DEFAULT now(),
    invitation_sent_at timestamptz,
    checked_in_at timestamptz
  )`,
  // Guests used to be told apart by phone. Now it is by email, so one phone can register a whole family.
  'ALTER TABLE guests DROP COLUMN IF EXISTS phone_key',
  'ALTER TABLE guests ADD COLUMN IF NOT EXISTS email_key text',
  'CREATE UNIQUE INDEX IF NOT EXISTS guests_email_key ON guests (email_key)',
  // Guests from before then may share an email. All are kept, and the first one holds the address.
  `UPDATE guests g SET email_key = lower(email)
   WHERE email_key IS NULL AND email <> '' AND NOT EXISTS (
     SELECT 1 FROM guests o WHERE lower(o.email) = lower(g.email)
     AND (o.email_key IS NOT NULL OR (o.registered_at, o.id) < (g.registered_at, g.id))
   )`,
  `CREATE TABLE IF NOT EXISTS story (
    id integer PRIMARY KEY CHECK (id = 1),
    text text NOT NULL,
    reference text NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS photos (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    src text NOT NULL,
    alt text NOT NULL,
    width integer NOT NULL,
    height integer NOT NULL,
    position integer NOT NULL,
    file text
  )`,
  'ALTER TABLE guests ENABLE ROW LEVEL SECURITY',
  'ALTER TABLE story ENABLE ROW LEVEL SECURITY',
  'ALTER TABLE photos ENABLE ROW LEVEL SECURITY',
];
