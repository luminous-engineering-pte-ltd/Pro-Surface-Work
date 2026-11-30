import { corePages, services, servicePath, subServicePath } from './services';
import { articles } from './blog';
import seo from './seo.json';

// One inventory for search and AI discovery; the build check verifies it against every HTML route.
export const indexablePages = [
  ...corePages,
  ...articles.map((article) => ({ href: `/blog/${article.slug}/`, title: article.title, description: article.description })),
  ...services.map((service) => ({ href: servicePath(service), title: service.title, description: service.metaDescription })),
  ...services.flatMap((service) => service.subServices.map((sub) => ({ href: subServicePath(service, sub), title: sub.title, description: sub.metaDescription })))
].filter((page) => !(seo.noindexPaths as string[]).includes(page.href));
