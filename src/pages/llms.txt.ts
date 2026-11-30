import type { APIContext } from 'astro';
import { indexablePages } from '@/data/sitePages';
import { company } from '@/data/services';

export function GET({ site }: APIContext) {
  const text = `# ${company.name}

> Floor and surface restoration services for homes and businesses in Singapore.

Contact: ${company.email} | ${company.phone}

## Pages

${indexablePages.map((page) => `- [${page.title}](${new URL(page.href, site).href}): ${page.description}`).join('\n')}

## Discovery

- [XML sitemap](${new URL('/sitemap.xml', site).href})
- [Crawler access policy](${new URL('/robots.txt', site).href})
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
