import 'server-only';

import type { Metadata } from 'next';

import { mediaImage } from '@/lib/media';
import { getSiteConfig, getSiteSettings } from '@/lib/queries/globals';
import { absoluteUrl, siteUrl } from '@/lib/site-url';
import type { Media } from '@/types/payload-types';

// §9: every page's metadata goes through buildMetadata(); the layout sets the
// `%s | {siteName}` template and metadataBase.

interface BuildMetadataArgs {
  /** Page title; omitted on the home page so the layout default (site name) applies. */
  title?: string;
  description?: string;
  /** Site path, e.g. "/blog/my-post"; becomes the canonical URL. */
  path: string;
  /** OG image upload; without one, the generated /opengraph-image is used. */
  image?: number | Media | null;
  type?: 'website' | 'article';
  publishedTime?: string | null;
  modifiedTime?: string | null;
  noIndex?: boolean;
}

export async function buildMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
  modifiedTime,
  noIndex,
}: BuildMetadataArgs): Promise<Metadata> {
  const [site, settings] = await Promise.all([getSiteConfig(), getSiteSettings()]);
  const seoDefaults = settings?.defaultSeo;
  const resolvedDescription = description || seoDefaults?.metaDescription || site.tagline;
  // §9 OG order: explicit image → (caller passes cover) → defaultSeo image → generated fallback.
  const og = mediaImage(image, 'og') ?? mediaImage(seoDefaults?.ogImage, 'og');
  const images = og
    ? [{ url: absoluteUrl(og.src), width: og.width, height: og.height, alt: og.alt }]
    : [{ url: absoluteUrl('/opengraph-image'), width: 1200, height: 630, alt: site.name }];
  const socialTitle = title ? `${title} | ${site.name}` : site.name;

  return {
    ...(title ? { title } : {}),
    description: resolvedDescription,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: {
      type,
      url: absoluteUrl(path),
      siteName: site.name,
      title: socialTitle,
      description: resolvedDescription,
      images,
      ...(type === 'article'
        ? {
            publishedTime: publishedTime ?? undefined,
            modifiedTime: modifiedTime ?? undefined,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: resolvedDescription,
      images: images.map((i) => i.url),
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Root metadata for the (frontend) layout: title template, metadataBase, defaults. */
export async function buildRootMetadata(): Promise<Metadata> {
  const [site, settings] = await Promise.all([getSiteConfig(), getSiteSettings()]);
  return {
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    title: {
      default: settings?.defaultSeo?.metaTitle || site.name,
      template: `%s | ${site.name}`,
    },
    description: settings?.defaultSeo?.metaDescription || site.tagline,
  };
}

// --- JSON-LD (§9) ---

type JsonLdObject = Record<string, unknown>;

export async function organizationJsonLd(): Promise<JsonLdObject> {
  const site = await getSiteConfig();
  const logo = mediaImage(site.logo);
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: absoluteUrl('/'),
    ...(logo ? { logo: absoluteUrl(logo.src) } : {}),
    ...(site.email ? { email: site.email } : {}),
    ...(site.socials.length ? { sameAs: site.socials.map((s) => s.url) } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

interface ArticleArgs {
  title: string;
  description: string;
  path: string;
  image?: number | Media | null;
  publishedAt?: string | null;
  updatedAt: string;
  authorName?: string;
}

export async function articleJsonLd(article: ArticleArgs): Promise<JsonLdObject> {
  const site = await getSiteConfig();
  const image = mediaImage(article.image, 'og') ?? mediaImage(article.image);
  const logo = mediaImage(site.logo);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(article.path) },
    ...(image ? { image: [absoluteUrl(image.src)] } : {}),
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    dateModified: article.updatedAt,
    author: article.authorName
      ? { '@type': 'Person', name: article.authorName, url: absoluteUrl('/about') }
      : { '@type': 'Organization', name: site.name, url: absoluteUrl('/') },
    publisher: {
      '@type': 'Organization',
      name: site.name,
      url: absoluteUrl('/'),
      ...(logo ? { logo: { '@type': 'ImageObject', url: absoluteUrl(logo.src) } } : {}),
    },
  };
}

export function faqJsonLd(items: readonly { question: string; answer: string }[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
