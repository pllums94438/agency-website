import { codeToTokens } from 'shiki';
import { createCssVariablesTheme } from 'shiki/core';

import { codeLanguages, shikiLanguage } from '@/lib/code';

// Colours come from --shiki-* variables that alias §7 tokens in globals.css, and tokens render
// as spans, so there is no innerHTML (§11) and no raw colour (rule 11).
const theme = createCssVariablesTheme({ name: 'css-variables', variablePrefix: '--shiki-' });
const ITALIC = 1;

interface CodeBlockProps {
  code: string;
  language?: string | null;
}

// Async server component: highlighting happens at build/revalidate time, never in the browser.
export async function CodeBlock({ code, language }: CodeBlockProps) {
  const lang = shikiLanguage(language);
  const { tokens } = await codeToTokens(code, { lang, theme });
  const label = codeLanguages[(language ?? 'plaintext') as keyof typeof codeLanguages];

  return (
    <figure className="my-8 overflow-hidden rounded-xl border border-border bg-surface">
      {label && (
        <figcaption className="border-b border-border px-4 py-2 font-mono text-xs text-fg-muted">
          {label}
        </figcaption>
      )}
      {/* Focusable so keyboard users can scroll long lines (WCAG 2.1.1, axe scrollable-region). */}
      <pre
        tabIndex={0}
        className="overflow-x-auto p-4 font-mono text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <code>
          {tokens.map((line, lineIndex) => (
            <span key={lineIndex} className="block min-h-[1lh]">
              {line.map((token, tokenIndex) => (
                <span
                  key={tokenIndex}
                  style={{
                    color: token.color,
                    fontStyle: token.fontStyle && token.fontStyle & ITALIC ? 'italic' : undefined,
                  }}
                >
                  {token.content}
                </span>
              ))}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
