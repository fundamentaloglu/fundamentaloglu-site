/**
 * Server-side reads for Yazılar. Everything goes through `pocketbasePublic`, so
 * PocketBase's own rules decide what a visitor sees: only posts that are
 * published and whose date has come. A missing collection (before the migration
 * has run) reads as "no posts", never as an error page.
 */
import { ClientResponseError } from 'pocketbase';
import pocketbasePublic from '@/lib/pocketbase-public.server';
import pocketbaseAdmin from '@/lib/pocketbase-client.server';
import logger from '@/lib/logger.server';
import type { Locale } from '@/lib/i18n';
import {
	POSTS_PER_PAGE,
	POST_SORT,
	postPath,
	categoryPath,
	toCategory,
	toPost,
	type Category,
	type Post,
	type RawCategoryRecord,
	type RawPost,
} from '@/lib/writing';

const guard = async <T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> => {
	try {
		return await run();
	} catch (error) {
		logger.warn(`writing: ${label} failed`, error);

		return fallback;
	}
};

export type PostList = { posts: Post[]; totalPages: number };

export const listPosts = (
	request: Request,
	{ locale, categoryId, page }: { locale: Locale; categoryId?: string; page: number },
): Promise<PostList> =>
	guard('list posts', async () => {
		const pb = pocketbasePublic(request);
		const filter = categoryId
			? pb.filter('lang = {:lang} && categories ?~ {:category}', { lang: locale, category: categoryId })
			: pb.filter('lang = {:lang}', { lang: locale });
		const result = await pb.listRecords<RawPost>('posts', {
			page,
			perPage: POSTS_PER_PAGE,
			sort: POST_SORT,
			filter,
			expand: 'categories',
		});

		return { posts: result.items.map(item => toPost(item, false)), totalPages: Math.max(1, result.totalPages) };
	}, { posts: [], totalPages: 1 });

/** Categories that have at least one published post in this language. */
export const listCategories = (request: Request, locale: Locale): Promise<Category[]> =>
	guard('list categories', async () => {
		const pb = pocketbasePublic(request);
		const [categories, used] = await Promise.all([
			pb.listRecords<RawCategoryRecord & { created: string }>('post_categories', { perPage: 200, sort: 'name_tr' }),
			pb.listRecords<{ categories?: string[] }>('posts', {
				perPage: 500,
				filter: pb.filter('lang = {:lang}', { lang: locale }),
				fields: 'categories',
				skipTotal: true,
			}),
		]);
		const inUse = new Set(used.items.flatMap(item => item.categories ?? []));

		return categories.items
			.filter(item => inUse.has(item.id))
			.map(item => toCategory(item, locale))
			.filter(item => item.name);
	}, []);

export const findCategory = (request: Request, slug: string, locale: Locale): Promise<Category | null> =>
	guard('find category', async () => {
		const pb = pocketbasePublic(request);
		const raw = await pb.findFirstRecord<RawCategoryRecord>('post_categories', pb.filter('slug = {:slug}', { slug }));

		return raw ? toCategory(raw, locale) : null;
	}, null);

export type PostView = {
	post: Post;
	older: Post | null;
	newer: Post | null;
	/** Path of the same post in the other language, when a translation is linked. */
	altPath: string | null;
};

export const getPost = (request: Request, locale: Locale, slug: string): Promise<PostView | null> =>
	guard('get post', async () => {
		const pb = pocketbasePublic(request);
		const raw = await pb.findFirstRecord<RawPost & { translation?: string; expand?: RawPost['expand'] & { translation?: RawPost } }>(
			'posts',
			pb.filter('lang = {:lang} && (slug = {:slug} || id = {:slug})', { lang: locale, slug }),
			{ expand: 'categories,translation' },
		);

		if (!raw) {
			return null;
		}

		const post = toPost(raw, true);
		const neighbour = async (operator: '<' | '>', sort: string) => {
			const found = await pb.listRecords<RawPost>('posts', {
				page: 1,
				perPage: 1,
				skipTotal: true,
				sort,
				filter: pb.filter(`lang = {:lang} && published_at ${operator} {:date} && id != {:id}`, {
					lang: locale,
					date: raw.published_at ?? '',
					id: raw.id,
				}),
			});

			return found.items[0] ? toPost(found.items[0], false) : null;
		};

		const other: Locale = locale === 'tr' ? 'en' : 'tr';
		let translated = raw.expand?.translation ?? null;

		if (!translated) {
			translated = await pb.findFirstRecord<RawPost>('posts', pb.filter('translation = {:id}', { id: raw.id }));
		}

		return {
			post,
			older: await neighbour('<', POST_SORT),
			newer: await neighbour('>', 'published_at,created'),
			altPath: translated?.slug && translated.lang === other ? postPath(other, translated.slug) : null,
		};
	}, null);

export type SitemapPost = { path: string; lastmod?: string };

/** Every published post and every category in use, in both languages. */
export const listSitemapEntries = (request: Request): Promise<SitemapPost[]> =>
	guard('sitemap entries', async () => {
		const pb = pocketbasePublic(request);
		const entries: SitemapPost[] = [];
		const categories = new Set<string>();

		for (let page = 1; page < 50; page += 1) {
			const result = await pb.listRecords<RawPost>('posts', {
				page,
				perPage: 200,
				sort: POST_SORT,
				expand: 'categories',
				fields: 'id,lang,slug,updated,published_at,expand.categories.id,expand.categories.slug,expand.categories.name_tr,expand.categories.name_en',
			});

			for (const raw of result.items) {
				const locale: Locale = raw.lang === 'en' ? 'en' : 'tr';
				const post = toPost(raw, false);

				entries.push({ path: postPath(locale, post.slug), lastmod: raw.updated || undefined });

				for (const category of post.categories) {
					categories.add(categoryPath(locale, category.slug));
				}
			}

			if (page >= result.totalPages) {
				break;
			}
		}

		return [...entries, ...[...categories].map(path => ({ path }))];
	}, []);

export type PreviewStatus = 'draft' | 'scheduled' | 'live';
export type PreviewView = { post: Post; status: PreviewStatus };

/** PocketBase ids are 15 random lowercase letters and digits, which is what makes a preview link private. */
const RECORD_ID = /^[a-z0-9]{15}$/;

/**
 * One post by its record id, published or not, for the owner's preview link.
 * This is the only place Yazılar reads with admin rights, and it takes nothing
 * from the request except a validated id, so it cannot be steered to other records.
 */
export const getPostPreview = (id: string): Promise<PreviewView | null> =>
	guard('preview post', async () => {
		if (!RECORD_ID.test(id)) {
			return null;
		}

		let raw: RawPost;

		try {
			raw = await pocketbaseAdmin.getRecord<RawPost>('posts', id, { expand: 'categories' });
		} catch (error) {
			if (error instanceof ClientResponseError && error.status === 404) {
				return null;
			}

			throw error;
		}

		const due = raw.published_at ? new Date(raw.published_at.replace(' ', 'T')).getTime() <= Date.now() : false;
		const status: PreviewStatus = !raw.published || !raw.published_at ? 'draft' : due ? 'live' : 'scheduled';

		return { post: toPost(raw, true), status };
	}, null);
