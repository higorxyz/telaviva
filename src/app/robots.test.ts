import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function load(siteUrl?: string) {
  if (siteUrl !== undefined) vi.stubEnv('NEXT_PUBLIC_SITE_URL', siteUrl);
  vi.resetModules();
  return (await import('./robots')).default();
}

type Rule = { userAgent: string; allow?: string; disallow: string | string[] };
const rules = async () => (await load()).rules as Rule[];

describe('robots', () => {
  it('lets every other crawler in except the API and service-worker paths', async () => {
    expect((await rules()).find((rule) => rule.userAgent === '*')).toEqual({
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/serwist/'],
    });
  });

  it('blocks GPTBot from the whole site', async () => {
    // GPTBot (OpenAI) crawled ~25k title pages in a day, each one rendered and cached on demand.
    expect((await rules()).find((rule) => rule.userAgent === 'GPTBot')).toEqual({ userAgent: 'GPTBot', disallow: '/' });
  });

  it('leaves the account and sign-in pages crawlable, so their noindex is seen', async () => {
    const { disallow } = (await rules()).find((rule) => rule.userAgent === '*') as { disallow: string[] };
    expect(disallow).not.toContain('/conta');
    expect(disallow).not.toContain('/entrar');
  });

  it('points to the sitemap on the default site URL', async () => {
    expect((await load('')).sitemap).toBe('https://telaviva.vercel.app/sitemap.xml');
  });

  it('points to the sitemap on the configured site URL', async () => {
    expect((await load('https://exemplo.dev')).sitemap).toBe('https://exemplo.dev/sitemap.xml');
  });
});
