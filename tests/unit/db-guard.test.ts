import { describe, expect, it } from 'vitest';

import { assertNotProductionDb, neonEndpoint } from '@/lib/dbGuard';

const PROD = 'ep-dark-frog-b4y6sctq';
const prodPooled = `postgresql://u:p@${PROD}-pooler.c-6.us-east-2.aws.neon.tech/neondb?sslmode=verify-full`;
const prodDirect = `postgresql://u:p@${PROD}.c-6.us-east-2.aws.neon.tech/neondb?sslmode=verify-full`;
const dev = 'postgresql://u:p@ep-delicate-cherry-b42dfj11-pooler.c-6.us-east-2.aws.neon.tech/neondb';

const run = (overrides: Partial<Parameters<typeof assertNotProductionDb>[0]>) => () =>
  assertNotProductionDb({
    urls: [dev, dev],
    productionEndpoint: PROD,
    nodeEnv: 'development',
    argv: ['node', 'next', 'dev'],
    ...overrides,
  });

describe('neonEndpoint', () => {
  it('reads the endpoint id from pooled and direct Neon URLs', () => {
    expect(neonEndpoint(prodPooled)).toBe(PROD);
    expect(neonEndpoint(prodDirect)).toBe(PROD);
    expect(neonEndpoint(' postgres://postgres:ci@localhost:55432/ci')).toBe('localhost');
    expect(neonEndpoint('not a url')).toBeNull();
  });
});

describe('assertNotProductionDb (§5.10, §12)', () => {
  it('allows the dev branch in development', () => {
    expect(run({})).not.toThrow();
  });

  it('refuses production in development, through either URL', () => {
    expect(run({ urls: [prodPooled, dev] })).toThrow(/production database/);
    expect(run({ urls: [dev, prodDirect] })).toThrow(/production database/);
    expect(run({ urls: [prodPooled, prodDirect], nodeEnv: undefined })).toThrow(/unset/);
  });

  it('allows production with NODE_ENV=production (deploys, `payload migrate`)', () => {
    expect(
      run({ urls: [prodPooled, prodDirect], nodeEnv: 'production', argv: ['payload', 'migrate'] }),
    ).not.toThrow();
  });

  it('never allows destructive migrate commands on production', () => {
    for (const command of ['migrate:fresh', 'migrate:reset', 'migrate:down', 'migrate:refresh']) {
      expect(
        run({ urls: [prodPooled, prodDirect], nodeEnv: 'production', argv: ['payload', command] }),
      ).toThrow(command);
    }
  });

  it('is off when PRODUCTION_DB_ENDPOINT is unset (CI, fresh clones)', () => {
    expect(run({ urls: [prodPooled, prodDirect], productionEndpoint: undefined })).not.toThrow();
    expect(run({ urls: [prodPooled], productionEndpoint: '  ' })).not.toThrow();
  });
});
