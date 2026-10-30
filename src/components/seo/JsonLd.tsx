interface JsonLdProps {
  data: Record<string, unknown>;
}

// §9/§11: the only sanctioned dangerouslySetInnerHTML. Data is built server-side from trusted
// sources; `<` is escaped so CMS text can never close the script tag.
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
