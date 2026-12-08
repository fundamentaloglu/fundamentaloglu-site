import type { Route } from './+types/sitemap.xml';
import { siteOrigin } from '@/lib/site-origin.server';
import { getProducts } from '@/api/ecommerce-api';
import { listSitemapEntries } from '@/lib/writing.server';

type SitemapEntry = {
	path: string;
	lastmod?: string;
};

const STATIC_PATHS = ['/', '/en', '/shop', '/en/shop', '/about', '/en/about', '/contact', '/en/contact', '/human-design', '/en/human-design', '/privacy', '/en/privacy'];

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function toLoc(origin: string, path: string): string {
	return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

function serializeSitemap(origin: string, entries: SitemapEntry[]): string {
	const urls = entries
		.map(entry => {
			const loc = escapeXml(toLoc(origin, entry.path));
			const lastmod = entry.lastmod
				? `\n\t\t<lastmod>${escapeXml(entry.lastmod)}</lastmod>`
				: '';

			return `\t<url>\n\t\t<loc>${loc}</loc>${lastmod}\n\t</url>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * Public dynamic URLs (blog posts, PDPs, articles).
 * Return `{ path, lastmod }` in the same change that adds a collection.
 * Return `[]` only while the site has no public records; clear those URLs
 * again in the same change that removes the collection.
 */
async function getDynamicEntries(): Promise<SitemapEntry[]> {
 const entries = new Map<string,SitemapEntry>(); let offset=0;
 for (;;) { const {products,count}=await getProducts({limit:2000,offset,exclude_types:'subscription'});
  for(const p of products) if(p.url_handle&&!p.seo.noindex) for(const prefix of ['', '/en']) entries.set(prefix+p.id,{path:`${prefix}/product/${p.url_handle}`,lastmod:p.updated_at||undefined});
  offset+=products.length; if(offset>=count||!products.length) break;
 }
 return [...entries.values()];
}

export async function loader({ request }: Route.LoaderArgs) {
	const origin = siteOrigin(request);
	// The writing index joins the sitemap once there is something to read there.
	const writing = await listSitemapEntries(request);
	const entries: SitemapEntry[] = [
		...STATIC_PATHS.map(path => ({ path })),
		...(writing.length > 0 ? [{ path: '/yazilar' }, { path: '/en/writing' }] : []),
		...writing,
		...(await getDynamicEntries()),
	];

	return new Response(serializeSitemap(origin, entries), {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
