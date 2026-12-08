import { Link } from 'react-router';
import type { ProductListItem } from '@/api/ecommerce-api';
import { useLocale, localizedPath } from '@/lib/i18n';
import { copy } from '@/data/copy';
import { findShopierBook } from '@/data/shopier-books';

/**
 * Editorial book list used on the home page and the shop page.
 * Each entry leads to the book's own page, where the purchase happens
 * (Shopier link, or the Hostinger cart for store-only products).
 */
export function ProductGrid({ products, limit }: { products: ProductListItem[]; limit?: number }) {
	const l = useLocale(),
		t = copy[l];
	const items = products
		.filter((p) => p.url_handle && p.type.value !== 'subscription')
		.sort((a, b) => Number(b.title.includes('Nazifa')) - Number(a.title.includes('Nazifa')))
		.slice(0, limit);
	return (
		<div className="book-list">
			{!items.length && <p>{t.empty}</p>}
			{items.map((p) => {
				const shopier = findShopierBook(p.title);
				const cover = shopier?.image || p.image;
				const details = shopier?.details?.[l];
				const href = localizedPath(l, `product/${p.url_handle}`);
				return (
					<article className="book-entry" key={p.id}>
						<Link className="book-entry-cover" to={href}>
							{cover ? (
								<img
									src={cover}
									alt={l === 'tr' ? `${p.title} — kitap kapağı` : `${p.title} — book cover`}
									width={300}
									height={450}
									loading="lazy"
								/>
							) : (
								<div className="book-cover">
									<span>FUNDA MENTALOĞLU</span>
									<h3>{p.title}</h3>
									<span>{t.format}</span>
								</div>
							)}
						</Link>
						<div className="book-entry-text">
							<p className="eyebrow">{t.format}</p>
							<h3>
								<Link to={href}>{p.title}</Link>
							</h3>
							{details && (
								<>
									<p className="book-meta">
										{details.series} · {details.genre}
									</p>
									<p className="book-excerpt">{details.description}</p>
								</>
							)}
							{p.price_formatted && <p className="book-price">{p.price_formatted}</p>}
							<Link className="text-link" to={href}>
								{l === 'tr' ? 'Kitabı incele' : 'View the book'}
							</Link>
						</div>
					</article>
				);
			})}
		</div>
	);
}
