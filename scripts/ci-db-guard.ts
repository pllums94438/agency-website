// CI only (§10 Phase 6, .github/workflows/e2e.yml): runs before `payload migrate:fresh`, which
// drops the whole `public` schema. Refuses (exit 1) unless the database is disposable: no admin
// users, no leads and no posts other than `pnpm seed:test` data. CI never creates users or leads,
// so a real (production or dev) database always fails this check.
// Run with NODE_ENV=production so Payload doesn't push the schema (push is dev-only, §5.10).
import config from '@payload-config';
import type { PostgresAdapter } from '@payloadcms/db-postgres';
import { getPayload } from 'payload';

const payload = await getPayload({ config });
const { pool } = payload.db as unknown as PostgresAdapter;

async function count(table: string, where = 'true'): Promise<number> {
  const { rows } = await pool.query<{ exists: string | null }>(
    `select to_regclass('public.${table}') as exists`,
  );
  if (!rows[0]?.exists) return 0;
  const result = await pool.query<{ n: string }>(`select count(*) as n from "${table}" where ${where}`);
  return Number(result.rows[0]?.n ?? 0);
}

const found = {
  users: await count('users'),
  leads: await count('leads'),
  posts: await count('posts', `slug is null or slug not like 'test-%'`),
};

if (Object.values(found).some((n) => n > 0)) {
  payload.logger.error(
    `Refusing to reset this database: it holds real content (${JSON.stringify(found)}). ` +
      'Point the CI secrets at an empty, disposable Neon branch.',
  );
  process.exit(1);
}

payload.logger.info(`Database is disposable (${JSON.stringify(found)}); safe to reset.`);
process.exit(0);
