import type { Route } from './+types/writing-preview';
import { seo } from '@/lib/seo';
import { writingCopy } from '@/data/writing-copy';
import { formatDate, writingRoot } from '@/lib/writing';
import { getPostPreview } from '@/lib/writing.server';
import { PostArticle } from '@/components/writing';

/**
 * Served at /yazilar/onizleme/:id and /en/writing/preview/:id.
 * The owner's private view of a post before it is published. It is never linked,
 * never in the sitemap, never indexed and never cached, and it shows the post exactly
 * as the public page will, under a one-line notice.
 */
const PRIVATE_HEADERS = {
	'Cache-Control': 'private, no-store, max-age=0',
	'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

export function headers() {
	return PRIVATE_HEADERS;
}

export async function loader({ params }: Route.LoaderArgs) {
	const view = await getPostPreview(params.id);

	if (!view) {
		throw new Response('Bulunamadı', { status: 404, headers: PRIVATE_HEADERS });
	}

	// The language switch in the header goes to the other language's list, since a preview has no twin.
	return { ...view, altPath: writingRoot(view.post.lang === 'tr' ? 'en' : 'tr') };
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	const label = loaderData ? writingCopy[loaderData.post.lang].previewLabel : 'ÖNİZLEME';

	return seo(
		{ matches, location },
		{ title: `${label}: ${loaderData?.post.title ?? ''} — Funda Mentaloğlu`, description: 'Yayın öncesi özel önizleme.', noindex: true },
	);
}

export default function WritingPreview({ loaderData }: Route.ComponentProps) {
	const { post, status } = loaderData;
	const t = writingCopy[post.lang];
	const note = status === 'draft' ? t.previewDraft : status === 'scheduled' ? t.previewScheduled(formatDate(post.publishedAt, post.lang)) : t.previewLive;

	return (
		<main className="post">
			<p className="post-preview" role="note">
				<strong>{t.previewLabel}</strong> {note}
			</p>
			<PostArticle post={post} locale={post.lang} />
		</main>
	);
}
