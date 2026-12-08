import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { Locale } from '@/lib/i18n';
import { writingCopy } from '@/data/writing-copy';
import { categoryPath, formatDate, isoDate, postPath, writingRoot, type Category, type Post } from '@/lib/writing';

/**
 * Starts from what the server rendered, then swaps in a fresh read from the browser.
 * A failed read leaves the server's version on screen.
 */
export function useRevalidated<T>(initial: T, load: () => Promise<T>, key: string): T {
	const [value, setValue] = useState(initial);

	useEffect(() => {
		let current = true;

		setValue(initial);
		load()
			.then(next => {
				if (current) {
					setValue(next);
				}
			})
			.catch(() => {});

		return () => {
			current = false;
		};
		// `key` identifies the page being read; `initial` and `load` are new objects on every render.
	}, [key]);

	return value;
}

export function CategoryLinks({ categories, locale }: { categories: Category[]; locale: Locale }) {
	return (
		<>
			{categories.map((category, index) => (
				<span key={category.id}>
					{index > 0 && ', '}
					<Link to={categoryPath(locale, category.slug)}>{category.name}</Link>
				</span>
			))}
		</>
	);
}

export function CategoryNav({ categories, current, locale }: { categories: Category[]; current: string | null; locale: Locale }) {
	const t = writingCopy[locale];

	if (categories.length === 0) {
		return null;
	}

	return (
		<nav className="writing-cats" aria-label={t.categories}>
			<Link to={writingRoot(locale)} aria-current={current ? undefined : 'page'}>
				{t.all}
			</Link>
			{categories.map(category => (
				<Link key={category.id} to={categoryPath(locale, category.slug)} aria-current={current === category.slug ? 'page' : undefined}>
					{category.name}
				</Link>
			))}
		</nav>
	);
}

export function PostEntry({ post, locale }: { post: Post; locale: Locale }) {
	const t = writingCopy[locale];

	return (
		<article className="writing-entry">
			<p className="writing-date">
				<time dateTime={isoDate(post.publishedAt)}>{formatDate(post.publishedAt, locale)}</time>
				{post.categories.length > 0 && (
					<>
						{' · '}
						<CategoryLinks categories={post.categories} locale={locale} />
					</>
				)}
			</p>
			<h2>
				<Link to={postPath(locale, post.slug)}>{post.title}</Link>
			</h2>
			{post.excerpt && <p className="writing-excerpt">{post.excerpt}</p>}
			<p className="writing-more">
				<Link to={postPath(locale, post.slug)} aria-label={`${post.title} — ${t.minutes(post.minutes)}`}>
					{t.minutes(post.minutes)} →
				</Link>
			</p>
		</article>
	);
}

/** The head, cover and text of one post. Shared by the public page and the draft preview. */
export function PostArticle({ post, locale }: { post: Post; locale: Locale }) {
	const t = writingCopy[locale];
	// A draft has no date yet, so the line must not start with a separator.
	const date = formatDate(post.publishedAt, locale);

	return (
		<article>
			<header className="post-head">
				<p className="post-meta">
					{date && (
						<>
							<time dateTime={isoDate(post.publishedAt)}>{date}</time>
							{' · '}
						</>
					)}
					{post.categories.length > 0 && (
						<>
							<CategoryLinks categories={post.categories} locale={locale} />
							{' · '}
						</>
					)}
					{t.minutes(post.minutes)}
				</p>
				<h1 className="display">{post.title}</h1>
			</header>

			{post.cover && (
				<figure className="post-cover">
					<img src={post.cover} alt={post.coverAlt} />
				</figure>
			)}

			<div className="post-body" dangerouslySetInnerHTML={{ __html: post.html }} />
		</article>
	);
}
