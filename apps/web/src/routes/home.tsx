import type { Route } from './+types/home';
import { Link } from 'react-router';
import { seo } from '@/lib/seo';
import { languageMeta } from '@/lib/language-meta';
import { localeFromPathname, heroImage, useLocale, localizedPath } from '@/lib/i18n';
import { copy } from '@/data/copy';
import { getProducts, EcommerceApiError } from '@/api/ecommerce-api';
import { ProductGrid } from '@/components/product-grid';
import { GuideSignup } from '@/components/guide-signup';

export async function loader() {
	try {
		return await getProducts({ limit: 4, exclude_types: 'subscription', sort_by: 'order', order: 'ASC' });
	} catch (e) {
		if (e instanceof EcommerceApiError && e.status === 404) throw new Response('Bulunamadı', { status: 404 });
		throw e;
	}
}

export function meta({ matches, location }: Route.MetaArgs) {
	const t = copy[localeFromPathname(location.pathname)];
	return [
		...languageMeta(location.pathname),
		...seo(
			{ matches, location },
			{
				title: `Funda Mentaloğlu — ${t.title} ${t.italic}`,
				description: t.intro,
				image: heroImage,
				jsonLd: [
					{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Funda Mentaloğlu' },
					{ '@context': 'https://schema.org', '@type': 'Person', name: 'Funda Mentaloğlu', jobTitle: 'Yazar' },
				],
			},
		),
	];
}

const ui = {
	tr: {
		bio: 'İlişkileri ve modern hayatı keskin bir mizahla anlatan yazar Zehra Serap Azbay’ın kalem adıyım.',
		writing: 'Yazardan',
		books: 'Kitaplar',
		digital: 'Dijital yayınlar',
		about: 'Hakkımda',
		readMore: 'Devamını oku',
		meet: 'Beni tanı',
		details: 'Ayrıntılar',
		readingMeta: '5.500 TL · 60 dakika · online',
		photoAlt: 'Yazar Funda Mentaloğlu portresi',
		portraitAlt: 'Yazar ve dijital yayıncı Funda Mentaloğlu portresi',
		freeLabel: 'Ücretsiz',
		readingLabel: 'Canlı okuma · online',
	},
	en: {
		bio: 'I am the pen name of author Zehra Serap Azbay, who writes about relationships and modern life with a sharp sense of humour.',
		writing: 'From the author',
		books: 'Books',
		digital: 'Digital publications',
		about: 'About',
		readMore: 'Read more',
		meet: 'About me',
		details: 'Details',
		readingMeta: '5,500 TL (about 100 USD) · 60 minutes · online',
		photoAlt: 'Portrait of author Funda Mentaloğlu',
		portraitAlt: 'Portrait of author and digital publisher Funda Mentaloğlu',
		freeLabel: 'Free',
		readingLabel: 'Live reading · online',
	},
};

export default function HomePage({ loaderData }: Route.ComponentProps) {
	const l = useLocale();
	const t = copy[l];
	const u = ui[l];
	const products = loaderData.products ?? [];
	const paras = String(t.aboutText).split('\n\n');
	const hd = localizedPath(l, 'human-design');
	const about = localizedPath(l, 'about');

	return (
		<main>
			{/* 2 · Author introduction */}
			<section className="home-intro">
				<div>
					<p className="eyebrow">{t.eyebrow}</p>
					<h1 className="display">
						{t.title} <em>{t.italic}</em>
					</h1>
					<p className="lead">{u.bio}</p>
					<Link className="button" to={localizedPath(l, 'shop')}>
						{t.discover}
					</Link>
				</div>
				<img src="/funda-giris.jpg" width={720} height={900} alt={u.photoAlt} />
			</section>

			{/* 3 · Editorial statement */}
			<section className="section" aria-labelledby="home-writing">
				<div className="section-head">
					<p className="eyebrow">{u.writing}</p>
				</div>
				<div className="section-body">
					<h2 className="display" id="home-writing">
						{t.aboutTitle}
					</h2>
					<p className="statement">{paras[1]}</p>
					<p className="prose">{paras[2]}</p>
					<Link className="text-link" to={about}>
						{u.readMore}
					</Link>
				</div>
			</section>

			{/* 4 · Selected books */}
			<section className="section" aria-labelledby="home-books">
				<div className="section-head">
					<p className="eyebrow">{u.books}</p>
					<Link className="text-link" to={localizedPath(l, 'shop')}>
						{t.all}
					</Link>
				</div>
				<div className="section-body">
					<h2 className="display" id="home-books">
						{t.featured}
					</h2>
					<ProductGrid products={products} limit={2} />
				</div>
			</section>

			{/* 5 · Selected digital publications */}
			<section className="section" aria-labelledby="home-digital">
				<div className="section-head">
					<p className="eyebrow">{u.digital}</p>
				</div>
				<div className="section-body">
					<h2 className="display" id="home-digital">
						{t.design}
					</h2>
					<ul className="entry-list">
						<li className="entry">
							<p className="eyebrow">{u.freeLabel}</p>
							<h3>{t.bodyTitle}</h3>
							<p>{t.bodyText}</p>
							<Link className="text-link" to={hd}>
								{t.chart}
							</Link>
						</li>
						<li className="entry">
							<p className="eyebrow">{u.readingLabel}</p>
							<h3>{t.readingTitle}</h3>
							<p>{t.readingText}</p>
							<p className="muted">{u.readingMeta}</p>
							<Link className="text-link" to={hd}>
								{u.details}
							</Link>
						</li>
					</ul>
				</div>
			</section>

			{/* 6 · Short author introduction */}
			<section className="section" aria-labelledby="home-about">
				<div className="section-head">
					<p className="eyebrow" id="home-about">
						{u.about}
					</p>
				</div>
				<div className="section-body home-brief">
					<img src="/funda-portrait.jpg" width={500} height={750} alt={u.portraitAlt} loading="lazy" />
					<div>
						<p className="statement">{paras[0]}</p>
						<Link className="text-link" to={about}>
							{u.meet}
						</Link>
					</div>
				</div>
			</section>

			{/* 7 · Newsletter (free guide signup) */}
			<GuideSignup />
		</main>
	);
}
