import type { Route } from './+types/writing-post';
import { Link } from 'react-router';
import { absoluteUrl, seo, siteOriginFrom } from '@/lib/seo';
import { heroImage, localeFromPathname, useLocale } from '@/lib/i18n';
import { writingCopy } from '@/data/writing-copy';
import { isoDate, postPath, writingRoot, type Post } from '@/lib/writing';
import { getPost } from '@/lib/writing.server';
import { fetchFreshPost } from '@/lib/writing-client';
import { PostArticle, useRevalidated } from '@/components/writing';

const SITE = 'https://fundamentaloglu.com';

/** Served at /yazilar/:slug and /en/writing/:slug. */
export async function loader({ request, params }: Route.LoaderArgs) {
	const locale = localeFromPathname(new URL(request.url).pathname);
	const view = await getPost(request, locale, params.slug);

	if (!view) {
		throw new Response('Bulunamadı', { status: 404 });
	}

	return { locale, slug: params.slug, ...view };
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	const locale = localeFromPathname(location.pathname);
	const t = writingCopy[locale];

	if (!loaderData) {
		return seo({ matches, location }, { title: `${t.title} — Funda Mentaloğlu`, description: t.description, noindex: true });
	}

	const { post, altPath } = loaderData;
	const origin = siteOriginFrom(matches);
	const path = postPath(post.lang, post.slug);
	const description = post.seoDescription || post.excerpt || t.description;
	const image = post.cover || heroImage;
	const alternates = altPath
		? [
				{ tagName: 'link', rel: 'alternate', hrefLang: post.lang, href: `${SITE}${path}` },
				{ tagName: 'link', rel: 'alternate', hrefLang: post.lang === 'tr' ? 'en' : 'tr', href: `${SITE}${altPath}` },
				{ tagName: 'link', rel: 'alternate', hrefLang: 'x-default', href: `${SITE}${post.lang === 'tr' ? path : altPath}` },
			]
		: [];

	return [
		...alternates,
		...seo(
			{ matches, location },
			{
				title: `${post.seoTitle || post.title} — Funda Mentaloğlu`,
				description,
				image,
				type: 'article',
				jsonLd: {
					'@context': 'https://schema.org',
					'@type': 'BlogPosting',
					headline: post.title,
					description,
					inLanguage: post.lang,
					datePublished: isoDate(post.publishedAt) || undefined,
					dateModified: isoDate(post.updatedAt) || isoDate(post.publishedAt) || undefined,
					image: absoluteUrl(origin, image),
					mainEntityOfPage: absoluteUrl(origin, path),
					author: { '@type': 'Person', name: 'Funda Mentaloğlu' },
					publisher: { '@type': 'Person', name: 'Funda Mentaloğlu' },
				},
			},
		),
	];
}

export default function WritingPost({ loaderData }: Route.ComponentProps) {
	const locale = useLocale();
	const t = writingCopy[locale];
	const { older, newer, slug } = loaderData;
	const post = useRevalidated<Post | null>(loaderData.post, () => fetchFreshPost(locale, slug), `${locale}:${slug}`);

	if (!post) {
		return (
			<main className="post">
				<p className="writing-empty">{t.gone}</p>
				<p>
					<Link className="text-link" to={writingRoot(locale)}>
						← {t.backToAll}
					</Link>
				</p>
			</main>
		);
	}

	return (
		<main className="post">
			<PostArticle post={post} locale={locale} />

			<nav className="post-foot" aria-label={t.title}>
				<div className="post-neighbours">
					{older && (
						<Link to={postPath(locale, older.slug)} rel="prev">
							<span>← {t.previous}</span>
							{older.title}
						</Link>
					)}
					{newer && (
						<Link to={postPath(locale, newer.slug)} rel="next">
							<span>{t.next} →</span>
							{newer.title}
						</Link>
					)}
				</div>
				<Link className="text-link" to={writingRoot(locale)}>
					← {t.backToAll}
				</Link>
			</nav>
		</main>
	);
}
