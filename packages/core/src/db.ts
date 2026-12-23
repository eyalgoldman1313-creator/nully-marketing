import 'server-only';
import postgres from 'postgres';

// Pooled Postgres connection. POSTGRES_URL is set by the Supabase <-> Vercel integration.
// When it is missing (before the integration is connected) every query returns null and
// the pages show an empty state instead of failing.
let client: ReturnType<typeof postgres> | null | undefined;

function getClient() {
  if (client !== undefined) return client;
  const raw = process.env.POSTGRES_URL ?? process.env.DATABASE_URL;
  // The integration's URL carries extra query params (sslmode, supa=...) that postgres.js would
  // forward to the server as startup parameters; drop them and set TLS explicitly instead.
  const url = raw ? raw.split('?')[0] : undefined;
  // max_pipeline: 1 = never send a second query on a connection before the first one is answered.
  // Pages that run more parallel queries than `max` otherwise hang behind Supabase's pooler.
  client = url ? postgres(url, { prepare: false, max: 3, max_pipeline: 1, idle_timeout: 20, ssl: 'require' }) : null;
  return client;
}

export function dbConfigured() {
  return getClient() !== null;
}

export async function q<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<T[] | null> {
  const sql = getClient();
  if (!sql) return null;
  try {
    return (await sql(strings, ...(values as never[]))) as unknown as T[];
  } catch (err) {
    console.error('db query failed', err);
    return null;
  }
}

export async function exec(strings: TemplateStringsArray, ...values: unknown[]) {
  const sql = getClient();
  if (!sql) throw new Error('database not configured');
  return sql(strings, ...(values as never[]));
}
