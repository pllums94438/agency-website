// TEST DATA ONLY. `pnpm seed:test` creates 12 sample posts + 3 sample case studies (plus one author
// and three generated cover images) for exercising pagination, the post page and case studies.
// `pnpm seed:test:clean` removes every record this script created. Records are marked by:
// slug prefix `test-`, post tag `test-data`, media alt prefix `[test data]`, and home-content stats
// whose label ends with `(test data)` (other stats are kept).
// Seeding first cleans, so re-running is safe. Runs with disableRevalidate (outside Next, R5).
import config from '@payload-config';
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical';
import { getPayload, type Field, type RichTextField } from 'payload';
import sharp from 'sharp';

const SLUG_PREFIX = 'test-';
const TAG = 'test-data';
const ALT_PREFIX = '[test data]';
const AUTHOR_SLUG = 'test-sample-author';
const STAT_SUFFIX = '(test data)';
// Phase 4 counters: an integer, a grouped integer and a decimal.
const TEST_STATS = [
  { label: `Sample projects ${STAT_SUFFIX}`, value: 48, suffix: '+' },
  { label: `Sample agents ${STAT_SUFFIX}`, value: 12, suffix: null },
  { label: `Sample hours ${STAT_SUFFIX}`, value: 1200, suffix: '+' },
  { label: `Sample uptime ${STAT_SUFFIX}`, value: 99.9, suffix: '%' },
];

const payload = await getPayload({ config });
// A fresh context per Local API call: Payload passes it to hooks by reference, and the cloud-storage
// afterChange hook sets `skipCloudStorage` on it after an upload. A shared object would make every
// later media upload skip the bucket when S3_BUCKET is set.
const context = () => ({ disableRevalidate: true });
// `payload run` forwards only positional args (flags are dropped), hence `clean`, not `--clean`.
const clean = process.argv.includes('clean');

async function removeTestData() {
  const isTest = (slug?: string | null) => Boolean(slug?.startsWith(SLUG_PREFIX));
  const posts = await payload.find({
    collection: 'posts',
    draft: true,
    pagination: false,
    depth: 0,
  });
  const studies = await payload.find({
    collection: 'case-studies',
    draft: true,
    pagination: false,
    depth: 0,
  });
  const media = await payload.find({ collection: 'media', pagination: false, depth: 0 });
  const authors = await payload.find({ collection: 'authors', pagination: false, depth: 0 });

  const removals: [string, number][] = [];
  for (const doc of posts.docs.filter((d) => isTest(d.slug))) {
    await payload.delete({ collection: 'posts', id: doc.id, context: context() });
  }
  removals.push(['posts', posts.docs.filter((d) => isTest(d.slug)).length]);
  for (const doc of studies.docs.filter((d) => isTest(d.slug))) {
    await payload.delete({ collection: 'case-studies', id: doc.id, context: context() });
  }
  removals.push(['case-studies', studies.docs.filter((d) => isTest(d.slug)).length]);
  const testMedia = media.docs.filter((d) => d.alt.startsWith(ALT_PREFIX));
  for (const doc of testMedia) await payload.delete({ collection: 'media', id: doc.id, context: context() });
  removals.push(['media', testMedia.length]);
  const testAuthors = authors.docs.filter((d) => d.slug === AUTHOR_SLUG);
  for (const doc of testAuthors)
    await payload.delete({ collection: 'authors', id: doc.id, context: context() });
  removals.push(['authors', testAuthors.length]);

  const home = await payload.findGlobal({ slug: 'home-content', depth: 0 });
  const stats = home.stats ?? [];
  const keptStats = stats.filter((stat) => !stat.label.endsWith(STAT_SUFFIX));
  if (keptStats.length !== stats.length) {
    await payload.updateGlobal({ slug: 'home-content', data: { stats: keptStats }, context: context() });
  }
  removals.push(['stats', stats.length - keptStats.length]);

  payload.logger.info(`Removed test data: ${removals.map(([c, n]) => `${n} ${c}`).join(', ')}`);
}

await removeTestData();
if (clean) process.exit(0);

// --- Editor configs for markdown → Lexical (uses each field's own features) ---
function richTextField(collection: 'posts' | 'case-studies', name: string) {
  const field = payload.collections[collection].config.fields.find(
    (f: Field) => 'name' in f && f.name === name,
  );
  if (!field || field.type !== 'richText') throw new Error(`${collection}.${name} is not richText`);
  return editorConfigFactory.fromField({ field: field as RichTextField });
}
const postEditor = richTextField('posts', 'content');
const caseStudyEditor = richTextField('case-studies', 'challenge');
const toLexical = (editorConfig: typeof postEditor, markdown: string) =>
  convertMarkdownToLexical({ editorConfig, markdown });

// --- Cover images: generated gradients (hex equivalents of the §7 brand/accent tokens) ---
const gradients = [
  ['#1b2a4a', '#3d7cf2'],
  ['#12302c', '#2fbfa0'],
  ['#2a1f45', '#7a5cf0'],
];
const covers = [];
for (const [index, [from, to]] of gradients.entries()) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/></svg>`;
  const data = await sharp(Buffer.from(svg)).png().toBuffer();
  covers.push(
    await payload.create({
      collection: 'media',
      data: { alt: `${ALT_PREFIX} Sample cover ${index + 1}` },
      file: { data, mimetype: 'image/png', name: `test-cover-${index + 1}.png`, size: data.length },
      context: context(),
    }),
  );
}

const author = await payload.create({
  collection: 'authors',
  data: {
    name: 'Sample Author (test data)',
    slug: AUTHOR_SLUG,
    role: 'Engineer (sample)',
    bio: 'Placeholder author for test data. Removed by pnpm seed:test:clean.',
    avatar: covers[0].id,
  },
  context: context(),
});

const categories = await payload.find({ collection: 'categories', pagination: false, depth: 0 });
const categoryId = (slug: string) => {
  const category = categories.docs.find((c) => c.slug === slug);
  if (!category) throw new Error(`Missing seeded category "${slug}" (run pnpm seed first)`);
  return category.id;
};

// --- 12 sample posts: 10 in ai-agents so that category paginates (>9) ---
const topics = [
  ['Designing tools an agent can actually use', ['ai-agents']],
  ['Chunking strategies for RAG', ['ai-agents', 'rag']],
  ['Evaluating agent answers against a test set', ['ai-agents']],
  ['Guardrails for tool-calling agents', ['ai-agents']],
  ['Choosing an embedding model', ['ai-agents', 'rag']],
  ['Tracing every model call in production', ['ai-agents']],
  ['When to use multiple agents', ['ai-agents']],
  ['Caching LLM responses safely', ['ai-agents']],
  ['Citing sources in RAG answers', ['ai-agents', 'rag']],
  ['Handing off from an agent to a person', ['ai-agents']],
  ['Typed APIs with Next.js route handlers', ['web-development']],
  ['Schema design for a headless CMS', ['web-development', 'engineering']],
] as const;

const postMarkdown = (
  title: string,
) => `This is a **sample post** created by \`pnpm seed:test\` to exercise the blog layout. It covers ${title.toLowerCase()} at a high level.

## Why it matters

Most problems in this area show up only with real inputs. Starting with a small, representative set of examples keeps the work grounded.

- Start from real user questions
- Measure before changing anything
- Keep each change small and reversible

### A first step

Write down what a good result looks like before building anything. See [our AI agents service](/services/ai-agents) for how we approach this.

## An example

\`\`\`ts
type ToolResult = { ok: true; data: unknown } | { ok: false; error: string };

export async function runTool(name: string, input: unknown): Promise<ToolResult> {
  // Sample code for the code-block renderer.
  return { ok: true, data: { name, input } };
}
\`\`\`

### What to watch for

> Small, measurable steps beat large rewrites.

## Next steps

Pick one improvement, measure it against your examples, and keep what works.`;

const callout = (content: string) => ({
  type: 'block',
  version: 2,
  format: '',
  fields: { id: crypto.randomUUID(), blockName: '', blockType: 'callout', variant: 'tip', content },
});

const now = Date.now();
const DAY = 24 * 60 * 60 * 1000;
for (const [index, [topic, categorySlugs]] of topics.entries()) {
  const number = String(index + 1).padStart(2, '0');
  const title = `Sample post ${number}: ${topic}`;
  const content = toLexical(postEditor, postMarkdown(topic));
  content.root.children.splice(3, 0, callout('Sample callout: this post is test data.') as never);
  await payload.create({
    collection: 'posts',
    data: {
      title,
      slug: `${SLUG_PREFIX}sample-post-${number}`,
      excerpt: `Sample post for testing the blog: ${topic.toLowerCase()}. Test data, removed by pnpm seed:test:clean.`,
      coverImage: covers[index % covers.length].id,
      content,
      author: author.id,
      categories: categorySlugs.map(categoryId),
      tags: [{ tag: TAG }],
      publishedAt: new Date(now - (topics.length - index) * DAY).toISOString(),
      _status: 'published',
    },
    context: context(),
  });
}

// --- 3 sample case studies, one per service ---
const studies = [
  ['Sample case study: Docs assistant', ['ai-agents'], ['OpenAI Agents SDK', 'PostgreSQL']],
  ['Sample case study: Marketing site rebuild', ['web-development'], ['Next.js', 'Payload CMS']],
  ['Sample case study: Evaluating a support bot', ['ai-solutions', 'ai-agents'], ['Python']],
] as const;
for (const [index, [title, service, stack]] of studies.entries()) {
  await payload.create({
    collection: 'case-studies',
    data: {
      title,
      slug: `${SLUG_PREFIX}sample-case-study-${index + 1}`,
      client: 'Sample client (test data)',
      service: [...service],
      summary: 'Test data for the case study pages. Removed by pnpm seed:test:clean.',
      coverImage: covers[index % covers.length].id,
      gallery: covers.map((cover) => ({ image: cover.id })),
      challenge: toLexical(
        caseStudyEditor,
        'This is **sample** challenge text.\n\n- A sample constraint\n- Another sample constraint',
      ),
      solution: toLexical(
        caseStudyEditor,
        'This is **sample** solution text.\n\n## Approach\n\nA short sample paragraph.',
      ),
      results: [
        { metric: 'Sample metric', value: 'n/a (sample)' },
        { metric: 'Another sample metric', value: 'n/a (sample)' },
      ],
      techStack: stack.map((name) => ({ name })),
      featured: true,
      order: index + 1,
      _status: 'published',
    },
    context: context(),
  });
}

const home = await payload.findGlobal({ slug: 'home-content', depth: 0 });
await payload.updateGlobal({
  slug: 'home-content',
  data: { stats: [...(home.stats ?? []), ...TEST_STATS] },
  context: context(),
});

payload.logger.info(
  `Seeded test data: ${topics.length} posts, ${studies.length} case studies, 1 author, ${covers.length} images, ${TEST_STATS.length} stats`,
);
process.exit(0);
