import { company, services, servicePath, subServicePath, type ServiceCategory, type SubService } from './services';
import { pageCopy } from './pageCopy';
import { articles } from './blog';
import seo from './seo.json';

const root = `${seo.site}/`;
const businessId = `${root}#business`;
const websiteId = `${root}#website`;
const absolute = (path: string) => new URL(path, root).href;
const ref = (id: string) => ({ '@id': id });
const singapore = { '@type': 'Country', name: 'Singapore' };

type Node = Record<string, any>;
type Crumb = { href: string; label: string };

function business(full = false): Node {
  return {
    '@type': 'HomeAndConstructionBusiness', '@id': businessId, name: company.name, url: root,
    ...(full ? {
      identifier: [
        { '@type': 'PropertyValue', propertyID: 'UEN', value: '53536999M' },
        { '@type': 'PropertyValue', propertyID: 'SSIC', name: 'Cutting, shaping and finishing of stone', value: '23960' }
      ],
      email: company.email, telephone: company.phone,
      address: { '@type': 'PostalAddress', streetAddress: company.streetAddress, addressLocality: company.location, postalCode: company.postalCode, addressCountry: 'SG' },
      areaServed: singapore, sameAs: company.socialProfiles,
      logo: ref(`${root}#logo`), image: absolute('/images/home-banner.jpeg'),
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: company.phone, email: company.email, areaServed: singapore }
    } : {})
  };
}
function website(): Node {
  return { '@type': 'WebSite', '@id': websiteId, url: root, name: company.name, inLanguage: 'en-SG', publisher: ref(businessId) };
}
function webpage(url: string, title: string, description: string, type = 'WebPage'): Node {
  return { '@type': type, '@id': `${url}#webpage`, url, name: title, description, inLanguage: 'en-SG', isPartOf: ref(websiteId), about: ref(businessId) };
}
function breadcrumb(url: string, items: Crumb[]): Node {
  return { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.label, item: absolute(item.href) })) };
}
function serviceNode(category: ServiceCategory, sub?: SubService): Node {
  const path = sub ? subServicePath(category, sub) : servicePath(category);
  const url = absolute(path);
  const content = pageCopy[sub?.slug ?? category.slug];
  const name = sub?.title ?? category.title;
  return { '@type': 'Service', '@id': `${url}#service`, name, serviceType: name, description: content?.description ?? sub?.metaDescription ?? category.metaDescription, url, provider: ref(businessId), areaServed: singapore, image: absolute(category.image), mainEntityOfPage: ref(`${url}#webpage`) };
}
function catalog(category?: ServiceCategory): Node {
  const path = category ? servicePath(category) : '/services/';
  const url = absolute(path);
  return { '@type': 'OfferCatalog', '@id': `${url}#catalog`, name: category?.title ?? 'Surface care services', url,
    itemListElement: category ? category.subServices.map(sub => ({ '@type': 'Offer', itemOffered: serviceNode(category, sub) })) : services.map(cat => cat.subServices.length ? catalog(cat) : ({ '@type': 'Offer', itemOffered: serviceNode(cat) })) };
}
function articleNode(url: string, article: typeof articles[number]): Node {
  return { '@type': 'BlogPosting', '@id': `${url}#article`, headline: article.title, description: article.description, url, mainEntityOfPage: ref(`${url}#webpage`), publisher: ref(businessId), ...(article.hasImage ? { image: absolute(article.image) } : {}) };
}

export function buildSchema({ url, title, description, image, extra }: { url: string; title: string; description: string; image: string; extra?: unknown | unknown[] }): Node {
  const path = new URL(url).pathname;
  const parts = path.split('/').filter(Boolean);
  const category = parts[0] === 'services' && parts[1] ? services.find(item => item.slug === parts[1]) : undefined;
  const sub = category && parts[2] ? category.subServices.find(item => item.slug === parts[2]) : undefined;
  const article = parts[0] === 'blog' && parts[1] ? articles.find(item => item.slug === parts[1]) : undefined;
  const home = path === '/';
  const type = path === '/about/' ? 'AboutPage' : path === '/contact/' ? 'ContactPage' : path === '/faq/' ? 'FAQPage' : ['/services/', '/blog/', '/projects/', '/reviews/'].includes(path) || (category && !sub && category.subServices.length) ? 'CollectionPage' : 'WebPage';
  const page = webpage(url, title, description, type);
  const graph: Node[] = [business(home || path === '/contact/' || path === '/about/'), website(), page];
  if (home) {
    graph[0].hasOfferCatalog = ref(`${absolute('/services/')}#catalog`);
    graph.push({ '@type': 'ImageObject', '@id': `${root}#logo`, url: absolute('/update-Pro.png'), caption: company.name }, catalog());
    page.primaryImageOfPage = absolute('/images/home-banner.jpeg');
  }
  if (path === '/services/') {
    graph.push(catalog(), breadcrumb(url, [{ href: '/', label: 'Home' }, { href: path, label: 'Services' }]));
    page.mainEntity = ref(`${url}#catalog`);
  }
  if (category) {
    const crumbs = [{ href: '/', label: 'Home' }, { href: '/services/', label: 'Services' }, { href: servicePath(category), label: category.title }];
    if (sub) crumbs.push({ href: subServicePath(category, sub), label: sub.title });
    graph.push(breadcrumb(url, crumbs));
    if (sub || !category.subServices.length) { graph.push(serviceNode(category, sub)); page.mainEntity = ref(`${url}#service`); }
    else { graph.push(catalog(category)); page.mainEntity = ref(`${url}#catalog`); }
  }
  if (path === '/blog/') graph.push({ '@type': 'Blog', '@id': `${url}#blog`, name: title, url, publisher: ref(businessId), mainEntityOfPage: ref(`${url}#webpage`) });
  if (article) {
    graph.push(articleNode(url, article), breadcrumb(url, [{ href: '/', label: 'Home' }, { href: '/blog/', label: 'Blog' }, { href: path, label: article.title }]));
    page.mainEntity = ref(`${url}#article`);
  }
  // Existing FAQ data is derived from the visible page content. Attach it to the page
  // without introducing a second WebPage entity for the same URL.
  for (const item of (Array.isArray(extra) ? extra : extra ? [extra] : []) as Node[]) {
    if (item['@type'] === 'FAQPage') {
      if (path === '/faq/') page.mainEntity = item.mainEntity;
      else graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: ref(websiteId), mainEntity: item.mainEntity });
    } else if (item['@type'] === 'BreadcrumbList' && path === '/reviews/') graph.push({ ...item, '@id': `${url}#breadcrumb` });
    else if (item['@type'] === 'CollectionPage' && path === '/reviews/') page.mainEntity = item.mainEntity;
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
export const serializeSchema = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
