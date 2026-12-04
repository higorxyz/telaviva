import type { MetadataRoute } from 'next';
import { env } from '@/lib/env';

/**
 * Everything is open to crawlers but the API and the service worker files. The account and sign-in pages stay open
 * on purpose: they are `noindex`, and a crawler must be allowed to fetch them to see that (a disallowed URL can still
 * be indexed from links, without its content). The sitemap lives on the canonical site URL.
 *
 * GPTBot (OpenAI's training crawler) is blocked: it brings no visitors and, in one day, crawled ~25k title pages,
 * each one rendered and cached on demand, which used up the plan's cache writes.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: 'GPTBot', disallow: '/' },
      { userAgent: '*', allow: '/', disallow: ['/api/', '/serwist/'] },
    ],
    sitemap: `${new URL(env.SITE_URL).origin}/sitemap.xml`,
  };
}
