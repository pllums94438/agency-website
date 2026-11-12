// §5.10, §12: keeps local development off the production database. Pure, so it is unit-tested;
// payload.config.ts calls it before the adapter connects (dev server, seed scripts, CLI).

/** Payload CLI commands that drop or roll back schema/data: never allowed on production. */
const DESTRUCTIVE = ['migrate:fresh', 'migrate:reset', 'migrate:down', 'migrate:refresh'];

/** Neon host of a connection string: `<endpoint>` or `<endpoint>-pooler`, then `.region…`. */
export function neonEndpoint(connectionString: string): string | null {
  try {
    const host = new URL(connectionString.trim()).hostname;
    return host.split('.')[0]?.replace(/-pooler$/, '') || null;
  } catch {
    return null;
  }
}

interface GuardInput {
  /** Every connection string the config might use (DATABASE_URL, DATABASE_URL_DIRECT). */
  urls: (string | undefined)[];
  /** PRODUCTION_DB_ENDPOINT, e.g. `ep-dark-frog-b4y6sctq`. Unset: the guard is off. */
  productionEndpoint: string | undefined;
  nodeEnv: string | undefined;
  argv: string[];
}

/**
 * Throws when a non-production run (dev server, seed/test scripts, any CLI without
 * NODE_ENV=production) or a destructive migrate command would connect to the production endpoint.
 */
export function assertNotProductionDb({ urls, productionEndpoint, nodeEnv, argv }: GuardInput) {
  const production = productionEndpoint?.trim();
  if (!production) return;
  const hits = urls.some((url) => url && neonEndpoint(url) === production);
  if (!hits) return;
  const destructive = argv.find((arg) => DESTRUCTIVE.includes(arg));
  if (destructive) {
    throw new Error(
      `Refusing to run \`payload ${destructive}\` against the production database ` +
        `(${production}). It drops or rolls back data (§5.10).`,
    );
  }
  if (nodeEnv !== 'production') {
    throw new Error(
      `DATABASE_URL points at the production database (${production}) while NODE_ENV is ` +
        `"${nodeEnv ?? 'unset'}". Development schema push would change production. Use the ` +
        '`dev` Neon branch in .env (§5.10, §12).',
    );
  }
}
