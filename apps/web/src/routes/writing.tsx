import type { Route } from './+types/writing';
import { Link } from 'react-router';
import { seo } from '@/lib/seo';
import { heroImage, localeFromPathname, useLocale } from '@/lib/i18n';
import { writingCopy } from '@/data/writing-copy';
import { categoryPath, categorySlugFromPath, writingRoot, type Category, type Post } from '@/lib/writing';
import { findCategory, listCategories, listPosts } from '@/lib/writing.server';
import { fetchFreshPosts } from '@/lib/writing-client';
import { CategoryNav, PostEntry, useRevalidated } from '@/components/writing';

const SITE = 'https://fundamentaloglu.com';

/** Served at /yazilar, /en/writing and, with a category, /yazilar/kategori/:slug, /en/writing/category/:slug. */
export async function loader({ request }: Route.LoaderArgs) {
	const url = new URL(request.url);
	const locale = localeFromPathname(url.pathname);
	const page = Math.max(1, Math.floor(Number(url.searchParams.get('page'))) || 1);
	const slug = categorySlugFromPath(url.pathname);
	const categories = await listCategories(request, locale);
	let category: Category | null = null;

	if (slug) {
		category = categories.find(item => item.slug === slug) ?? (await findCategory(request, slug, locale));

		if (!category) {
			throw new Response('Bulunamadı', { status: 404 });
		}
	}

	const { posts, totalPages } = await listPosts(request, { locale, categoryId: category?.id, page });
	const other = locale === 'tr' ? 'en' : 'tr';
	const altPath = category ? categoryPath(other, category.slug) : writingRoot(other);
	const noPostsAtAll = posts.length === 0 && !category && page === 1;
	// An empty list points to the other language only when that one has something to read.
	const otherHasPosts = noPostsAtAll && (await listPosts(request, { locale: other, page: 1 })).posts.length > 0;

	return { locale, page, totalPages, posts, categories, category, altPath, noPostsAtAll, otherHasPosts };
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	const locale = localeFromPathname(location.pathname);
	const t = writingCopy[locale];

	if (!loaderData) {
		return seo({ matches, location }, { title: `${t.title} — Funda Mentaloğlu`, description: t.description, noindex: true });
	}

	const category = loaderData.category;
	const base = category ? categoryPath('tr', category.slug) : writingRoot('tr');
	const baseEn = category ? categoryPath('en', category.slug) : writingRoot('en');
	const title = category ? `${category.name} — ${t.title} — Funda Mentaloğlu` : `${t.title} — Funda Mentaloğlu`;

	return [
		{ tagName: 'link', rel: 'alternate', hrefLang: 'tr', href: `${SITE}${base}` },
		{ tagName: 'link', rel: 'alternate', hrefLang: 'en', href: `${SITE}${baseEn}` },
		{ tagName: 'link', rel: 'alternate', hrefLang: 'x-default', href: `${SITE}${base}` },
		...seo(
			{ matches, location },
			{
				title,
				description: t.description,
				image: heroImage,
				path: loaderData.page > 1 ? `${location.pathname}?page=${loaderData.page}` : undefined,
				noindex: loaderData.noPostsAtAll,
			},
		),
	];
}

export default function Writing({ loaderData }: Route.ComponentProps) {
	const locale = useLocale();
	const t = writingCopy[locale];
	const { category, page, categories } = loaderData;
	const fresh = useRevalidated<{ posts: Post[]; totalPages: number }>(
		{ posts: loaderData.posts, totalPages: loaderData.totalPages },
		() => fetchFreshPosts(locale, category?.id, page),
		`${locale}:${category?.id ?? ''}:${page}`,
	);
	const base = category ? categoryPath(locale, category.slug) : writingRoot(locale);

	return (
		<main className="writing">
			<header className="writing-head">
				<p className="eyebrow">{t.eyebrow}</p>
				<h1 className="display">{category ? category.name : t.title}</h1>
				{!category && <p className="lead">{t.lead}</p>}
				<CategoryNav categories={categories} current={category?.slug ?? null} locale={locale} />
			</header>

			{fresh.posts.length === 0 ? (
				<p className="writing-empty">
					{loaderData.otherHasPosts ? t.onlyOtherLanguage : t.empty}{' '}
					{loaderData.otherHasPosts && (
						<Link className="text-link" to={loaderData.altPath}>
							{t.otherLanguageLink}
						</Link>
					)}
				</p>
			) : (
				<div className="writing-list">
					{fresh.posts.map(post => (
						<PostEntry key={post.id} post={post} locale={locale} />
					))}
				</div>
			)}

			{(page > 1 || page < fresh.totalPages) && (
				<nav className="writing-pager" aria-label={t.pageLabel}>
					{page < fresh.totalPages && (
						<Link className="text-link" to={`${base}?page=${page + 1}`} rel="next">
							{t.older} →
						</Link>
					)}
					{page > 1 && (
						<Link className="text-link" to={page === 2 ? base : `${base}?page=${page - 1}`} rel="prev">
							← {t.newer}
						</Link>
					)}
				</nav>
			)}
		</main>
	);
}
