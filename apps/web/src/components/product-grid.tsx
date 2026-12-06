import { Link } from 'react-router';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import type { ProductListItem } from '@/api/ecommerce-api';
import { useLocale, localizedPath } from '@/lib/i18n';
import { copy } from '@/data/copy';
import { findShopierBook } from '@/data/shopier-books';

export function ProductGrid({ products }: { products: ProductListItem[] }) {
  const l = useLocale(), t = copy[l];
  const items = products.filter(p => p.url_handle && p.type.value !== 'subscription');
  const bookIndex = items.findIndex(p => p.title.includes('Küfürsüz Aşklar'));
  const nazifaIndex = items.findIndex(p => p.title.includes('Nazifa'));
  if (bookIndex >= 0 && nazifaIndex >= 0 && bookIndex < nazifaIndex) {
    const [book] = items.splice(bookIndex, 1);
    items.splice(items.findIndex(p => p.title.includes('Nazifa')) + 1, 0, book);
  }
  return <div className="product-grid">
    {!items.length && <p>{t.empty}</p>}
    {items.map((p, i) => {
      const shopier = findShopierBook(p.title);
      const cover = shopier?.image || p.image;
      const details = shopier?.details?.[l];
      return <div key={p.id}>
        <Link className="product-card" to={localizedPath(l, `product/${p.url_handle}`)}>
          <div className={`book-stage stage-${i % 4}`}>
            {cover ? <img src={cover} alt={p.title} width={400} height={500} loading="lazy" style={details ? { width: '100%', height: '100%', objectFit: 'contain' } : undefined} /> : <div className="book-cover"><span>FUNDA MENTALOĞLU</span><h3>{p.title}</h3><div className="cover-emblem"><BookOpen size={30} strokeWidth={1}/></div><span>{p.title.includes('Human') ? 'HUMAN DESIGN' : 'DİJİTAL KİTAP'}</span></div>}
          </div>
          <div className="product-caption"><div><p className="eyebrow">{t.format}</p><h3>{p.title}</h3>{details && <p style={{ fontSize: '10px', lineHeight: 1.7, marginBottom: '10px' }}>{details.series}<br/>{details.genre} · {details.format}</p>}<span>{p.price_formatted}</span></div><ArrowUpRight size={19}/></div>
        </Link>
        {shopier && <a className="button" href={shopier.url} target="_blank" rel="noopener noreferrer" style={{ width: '100%', marginTop: '14px' }}>{l === 'tr' ? 'Satın al' : 'Buy now'}</a>}
      </div>;
    })}
  </div>;
}
