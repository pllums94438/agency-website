import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'src/app/(payload)/**',
      'src/types/payload-types.ts',
      'src/migrations/**',
      // Gitignored output (screenshots, local scratch tooling), plus Playwright output.
      'screenshots/**',
      'test-results/**',
      'playwright-report/**',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    // App Router only (§2: no Pages Router), so this rule has no pages dir to check.
    rules: { '@next/next/no-html-link-for-pages': 'off' },
  },
];

export default config;
