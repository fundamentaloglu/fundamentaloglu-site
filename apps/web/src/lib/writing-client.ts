/**
 * Browser-side re-read of Yazılar. Published pages are edge-cached, so a post added
 * or edited today could otherwise stay hidden from the first visitors for days.
 * The page renders from the server's data at once, then swaps in what PocketBase
 * says now. Failures keep what is already on screen.
 */
import pb from '@/lib/pocketbase-client';
import type { Locale } from '@/lib/i18n';
import { POSTS_PER_PAGE, POST_SORT, toPost, type Post, type RawPost } from '@/lib/writing';

const NO_CANCEL = { requestKey: null };

export async function fetchFreshPosts(locale: Locale, categoryId: string | undefined, page: number) {
	const filter = categoryId
		? pb.filter('lang = {:lang} && categories ?~ {:category}', { lang: locale, category: categoryId })
		: pb.filter('lang = {:lang}', { lang: locale });
	const result = await pb.collection<RawPost & { id: string }>('posts').getList(page, POSTS_PER_PAGE, {
		...NO_CANCEL,
		sort: POST_SORT,
		filter,
		expand: 'categories',
	});

	return { posts: result.items.map(item => toPost(item, false)), totalPages: Math.max(1, result.totalPages) };
}

/** `null` when the post is no longer public (unpublished, deleted or dated in the future). */
export async function fetchFreshPost(locale: Locale, slug: string): Promise<Post | null> {
	const result = await pb.collection<RawPost & { id: string }>('posts').getList(1, 1, {
		...NO_CANCEL,
		skipTotal: true,
		filter: pb.filter('lang = {:lang} && (slug = {:slug} || id = {:slug})', { lang: locale, slug }),
		expand: 'categories',
	});

	return result.items[0] ? toPost(result.items[0], true) : null;
}
