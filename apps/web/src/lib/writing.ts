/**
 * Yazılar (personal writing): types, paths, dates and the HTML cleaner.
 * Isomorphic on purpose: the server renders a post, and the browser re-reads it
 * on arrival, because published pages are edge-cached for days.
 */
import type { Locale } from '@/lib/i18n';

/** PocketBase's public file endpoint, the same prefix the browser client uses. */
const FILES_BASE = '/hcgi/platform/api/files';

export const POSTS_PER_PAGE = 10;
export const POST_SORT = '-published_at,-created';

export type Category = { id: string; slug: string; name: string };

export type Post = {
	id: string;
	slug: string;
	lang: Locale;
	title: string;
	excerpt: string;
	/** Sanitized HTML. Empty in lists, which never render the body. */
	html: string;
	minutes: number;
	publishedAt: string;
	updatedAt: string;
	categories: Category[];
	cover: string;
	coverThumb: string;
	coverAlt: string;
	seoTitle: string;
	seoDescription: string;
};

type RawCategory = { id: string; slug?: string; name_tr?: string; name_en?: string };

export type RawPost = {
	id: string;
	lang?: string;
	slug?: string;
	title?: string;
	excerpt?: string;
	body?: string;
	published_at?: string;
	updated?: string;
	cover?: string;
	cover_alt?: string;
	/** Files uploaded for use inside the text; the body refers to them as gorsel:1, gorsel:2 ... */
	images?: string[];
	published?: boolean;
	seo_title?: string;
	seo_description?: string;
	expand?: { categories?: RawCategory[] | RawCategory };
};

export type RawCategoryRecord = RawCategory;

/* ---------- paths ---------- */

export const writingRoot = (locale: Locale) => (locale === 'en' ? '/en/writing' : '/yazilar');
export const postPath = (locale: Locale, slug: string) => `${writingRoot(locale)}/${encodeURIComponent(slug)}`;
export const categoryPath = (locale: Locale, slug: string) =>
	locale === 'en' ? `/en/writing/category/${encodeURIComponent(slug)}` : `/yazilar/kategori/${encodeURIComponent(slug)}`;

/** The category segment of a writing URL, if there is one. */
export const categorySlugFromPath = (pathname: string): string | null => {
	const match = pathname.match(/^\/(?:en\/writing\/category|yazilar\/kategori)\/([^/]+)\/?$/);

	return match ? decodeURIComponent(match[1]) : null;
};

/* ---------- dates ---------- */

const parseDate = (value: string): Date | null => {
	if (!value) {
		return null;
	}

	const date = new Date(value.includes('T') ? value : value.replace(' ', 'T'));

	return Number.isNaN(date.getTime()) ? null : date;
};

/** A fixed time zone keeps the server's and the browser's text identical. */
export const formatDate = (value: string, locale: Locale): string => {
	const date = parseDate(value);

	if (!date) {
		return '';
	}

	return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone: 'Europe/Istanbul',
	}).format(date);
};

export const isoDate = (value: string): string => parseDate(value)?.toISOString() ?? '';

/* ---------- HTML cleaner ---------- */

const ALLOWED_TAGS = new Set([
	'p', 'br', 'h2', 'h3', 'h4', 'strong', 'em', 'u', 's', 'blockquote', 'ul', 'ol', 'li',
	'a', 'img', 'figure', 'figcaption', 'hr', 'sub', 'sup', 'code', 'pre',
]);
const VOID_TAGS = new Set(['br', 'img', 'hr']);
const RENAMED: Record<string, string> = { h1: 'h2', h5: 'h4', h6: 'h4', b: 'strong', i: 'em', strike: 's', del: 's' };

const COMMENTS = /<!--[\s\S]*?-->/g;
const DROPPED_BLOCKS = /<(script|style|iframe|object|embed|noscript|template|svg|math|form|textarea|title|head)\b[\s\S]*?<\/\1\s*>/gi;
const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
const ATTRIBUTE = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const SAFE_LINK = /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;
const SAFE_IMAGE = /^(?:https:\/\/|\/(?!\/))/i;

const escapeAttribute = (value: string) => value.replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeText = (value: string) => value.replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const trimValue = (value: string | undefined) => (value ?? '').trim();

const readAttributes = (source: string): Record<string, string> => {
	const found: Record<string, string> = {};

	for (const match of source.matchAll(ATTRIBUTE)) {
		const name = match[1].toLowerCase();

		if (!(name in found)) {
			found[name] = trimValue(match[2] ?? match[3] ?? match[4]);
		}
	}

	return found;
};

/**
 * Keeps only the formatting an essay needs (paragraphs, headings, emphasis, quotes,
 * lists, links, images) and drops everything else, scripts and styles included.
 * Anything outside this list is removed, and tags left open are closed.
 */
export function sanitizeHtml(input: string): string {
	const source = input.replace(COMMENTS, '').replace(DROPPED_BLOCKS, '');
	const open: string[] = [];
	let output = '';
	let cursor = 0;

	for (const match of source.matchAll(TAG)) {
		const start = match.index ?? 0;

		output += escapeText(source.slice(cursor, start));
		cursor = start + match[0].length;

		const raw = match[2].toLowerCase();
		const name = RENAMED[raw] ?? raw;

		if (!ALLOWED_TAGS.has(name)) {
			continue;
		}

		if (match[1] === '/') {
			const at = open.lastIndexOf(name);

			if (at !== -1) {
				while (open.length > at) {
					output += `</${open.pop()}>`;
				}
			}

			continue;
		}

		const attributes = readAttributes(match[3]);
		let extra = '';

		if (name === 'a') {
			const href = attributes.href ?? '';

			if (SAFE_LINK.test(href)) {
				extra = ` href="${escapeAttribute(href)}"${/^https?:/i.test(href) ? ' rel="noopener noreferrer"' : ''}`;
			}
		} else if (name === 'img') {
			const src = attributes.src ?? '';

			if (!SAFE_IMAGE.test(src)) {
				continue;
			}

			extra = ` src="${escapeAttribute(src)}" alt="${escapeAttribute(attributes.alt ?? '')}" loading="lazy" decoding="async"`;

			for (const size of ['width', 'height']) {
				if (/^\d{1,4}$/.test(attributes[size] ?? '')) {
					extra += ` ${size}="${attributes[size]}"`;
				}
			}
		}

		output += `<${name}${extra}>`;

		if (!VOID_TAGS.has(name)) {
			open.push(name);
		}
	}

	output += escapeText(source.slice(cursor));

	while (open.length > 0) {
		output += `</${open.pop()}>`;
	}

	return output;
}

/* ---------- text helpers ---------- */

const decodeEntities = (text: string) =>
	text
		.replaceAll('&nbsp;', ' ')
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replaceAll('&amp;', '&');

export const plainText = (html: string): string => decodeEntities(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

/** The first sentences of the text, cut at a word, for posts without an excerpt. */
export const makeExcerpt = (text: string, max = 220): string => {
	if (text.length <= max) {
		return text;
	}

	const cut = text.slice(0, max);
	const at = cut.lastIndexOf(' ');

	return `${(at > max / 2 ? cut.slice(0, at) : cut).replace(/[\s,;:.\-–—]+$/, '')}…`;
};

export const readingMinutes = (text: string): number => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));

/* ---------- records to view models ---------- */

const fileUrl = (recordId: string, filename: string, thumb: string) =>
	`${FILES_BASE}/posts/${recordId}/${encodeURIComponent(filename)}?thumb=${thumb}`;

/**
 * The text refers to uploaded images by position, e.g. <img src="gorsel:2">, so it can be written
 * before the files exist and never depends on the random file names PocketBase gives them.
 * A number with no file behind it is left as is, and the cleaner then drops the image.
 */
const IMAGE_PLACEHOLDER = /(\bsrc\s*=\s*)(["'])(?:gorsel|image):(\d{1,2})\2/gi;

export const resolveImages = (body: string, recordId: string, images: string[] = []): string =>
	body.replace(IMAGE_PLACEHOLDER, (whole, attribute: string, quote: string, position: string) => {
		const file = images[Number(position) - 1];

		return file ? `${attribute}${quote}${fileUrl(recordId, file, '1600x0')}${quote}` : whole;
	});

export const toCategory = (raw: RawCategory, locale: Locale): Category => ({
	id: raw.id,
	slug: raw.slug || raw.id,
	name: (locale === 'en' ? raw.name_en || raw.name_tr : raw.name_tr) || '',
});

const categoriesOf = (expand: RawPost['expand'], locale: Locale): Category[] => {
	const raw = expand?.categories;
	const list = Array.isArray(raw) ? raw : raw ? [raw] : [];

	return list.map(item => toCategory(item, locale)).filter(item => item.name);
};

export function toPost(raw: RawPost, withBody: boolean): Post {
	const body = resolveImages(raw.body ?? '', raw.id, raw.images);
	const text = plainText(body);
	const lang: Locale = raw.lang === 'en' ? 'en' : 'tr';

	return {
		id: raw.id,
		slug: raw.slug || raw.id,
		lang,
		title: raw.title ?? '',
		excerpt: (raw.excerpt ?? '').trim() || makeExcerpt(text),
		html: withBody ? sanitizeHtml(body) : '',
		minutes: readingMinutes(text),
		publishedAt: raw.published_at ?? '',
		updatedAt: raw.updated ?? '',
		categories: categoriesOf(raw.expand, lang),
		cover: raw.cover ? fileUrl(raw.id, raw.cover, '1600x0') : '',
		coverThumb: raw.cover ? fileUrl(raw.id, raw.cover, '800x0') : '',
		coverAlt: raw.cover_alt ?? '',
		seoTitle: (raw.seo_title ?? '').trim(),
		seoDescription: (raw.seo_description ?? '').trim(),
	};
}
