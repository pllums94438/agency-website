import type { BundledLanguage } from 'shiki';

// Code block languages: the admin picker (Posts CodeBlock) and the shiki renderer share this list.
export const codeLanguages = {
  ts: 'TypeScript',
  tsx: 'TSX',
  js: 'JavaScript',
  python: 'Python',
  bash: 'Bash',
  json: 'JSON',
  sql: 'SQL',
  plaintext: 'Plain text',
} as const;

export type CodeLanguage = keyof typeof codeLanguages;

// Typed map: every admin language must be a real shiki grammar (checked at compile time).
const grammars: Record<CodeLanguage, BundledLanguage | 'text'> = {
  ts: 'ts',
  tsx: 'tsx',
  js: 'js',
  python: 'python',
  bash: 'bash',
  json: 'json',
  sql: 'sql',
  plaintext: 'text',
};

/** shiki grammar id for a stored language; anything unknown renders as plain text. */
export const shikiLanguage = (language?: string | null) =>
  language && language in grammars ? grammars[language as CodeLanguage] : 'text';
