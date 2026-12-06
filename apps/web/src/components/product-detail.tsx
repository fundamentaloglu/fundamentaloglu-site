import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, ArrowLeft, ShoppingBag } from 'lucide-react';
import { type Product, getProductQuantities, EcommerceTrackingEvent, trackEcommerceEvent } from '@/api/ecommerce-api';
import { useProductOptions } from '@/hooks/use-product-options';
import { useCart, cartLineFromVariant } from '@/hooks/use-ecommerce-cart';
import { useLocale, localizedPath } from '@/lib/i18n';
import { copy } from '@/data/copy';
import { findShopierBook } from '@/data/shopier-books';
import { ProductReviews } from '@/components/product-reviews';

export function ProductDetail({ product }: { product: Product }) {
  const l = useLocale(), t = copy[l], picker = useProductOptions(product), cart = useCart();
  const shopier = findShopierBook(product.title);
  const details = shopier?.details?.[l];
  const cover = shopier?.image || product.image;
  const isReady = product.metadata?.digital_ready === 'true';
  const [added, setAdded] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(false), [quantity, setQuantity] = useState(1);
  useEffect(() => {
    if (picker.variant) trackEcommerceEvent({ event: EcommerceTrackingEvent.ViewItem, items: [{ product, variant: picker.variant, quantity: 1 }] });
  }, [product, picker.variant]);
  const add = async () => {
    if (!picker.variant) return;
    setBusy(true); setError(false);
    try {
      if (picker.variant.manage_inventory) {
        const { variants } = await getProductQuantities({ fields: 'inventory_quantity', product_ids: [product.id] });
        const stock = variants.find(v => v.id === picker.variant!.id)?.inventory_quantity ?? 0;
        const existing = cart.lines.find(line => line.variantId === picker.variant!.id)?.quantity ?? 0;
        if (stock < quantity + existing) throw new Error('stock');
      }
      cart.addLine(cartLineFromVariant({ product, variant: picker.variant, quantity }));
      setAdded(true);
    } catch { setError(true); } finally { setBusy(false); }
  };
  return <main className="page-shell">
    <Link className="text-link" to={localizedPath(l, 'shop')}><ArrowLeft size={16}/>{t.back}</Link>
    <div className="product-detail">
      <div className="book-stage stage-0">{cover ? <img src={cover} alt={product.title} width={500} height={650} style={details ? { width: '100%', height: '100%', objectFit: 'contain' } : undefined}/> : <div className="book-cover"><span>FUNDA MENTALOĞLU</span><h2>{product.title}</h2><BookOpen size={40} strokeWidth={1}/><span>{t.format}</span></div>}</div>
      <div className="product-info">
        <p className="eyebrow">{t.format}</p><h1 className="display">{product.title}</h1>
        <p className="price">{picker.variant?.sale_price_formatted || picker.variant?.price_formatted || product.price_formatted}</p>
        {details ? <><p className="muted">{details.series}<br/>{details.genre} · {details.format}</p><div className="html-copy"><p>{details.description}</p></div></> : <div className="html-copy" dangerouslySetInnerHTML={{ __html: product.description }}/>}
        {shopier && <a className="button" href={shopier.url} target="_blank" rel="noopener noreferrer" style={{ marginTop: '10px' }}>{l === 'tr' ? 'Satın al' : 'Buy now'}</a>}
        {!details && <>
          {product.options.map(option => <fieldset key={option.id}><legend>{option.title}</legend>{[...new Set(option.values.map(v => v.value))].map(value => <button className="option-chip" key={value} disabled={!picker.isValueAvailable(option.id, value)} aria-pressed={picker.selection[option.id] === value} onClick={() => { picker.select(option.id, value); setAdded(false); }}>{value}</button>)}</fieldset>)}
          <div className="buy-row"><label>{l === 'tr' ? 'Adet' : 'Quantity'}<input aria-label={l === 'tr' ? 'Adet' : 'Quantity'} type="number" min={1} max={picker.maxQuantity ?? 99} value={quantity} onChange={e => { setQuantity(Math.max(1, Math.min(picker.maxQuantity ?? 99, Number(e.target.value) || 1))); setAdded(false); }}/></label><button className="button" disabled={busy || !isReady || !product.purchasable || !picker.canAddToCart} onClick={add}><ShoppingBag size={17}/>{busy ? t.loading : !isReady || !product.purchasable || !picker.canAddToCart ? t.unavailable : added ? t.added : t.add}</button></div>
          {error && <p role="alert">{t.stock}</p>}{added && <Link className="text-link" to={localizedPath(l, 'cart')}>{t.cart} ↗</Link>}
          <p className="catalog-note">{t.sample}</p>
        </>}
        {product.additional_info.map(info => <details key={info.id}><summary>{info.title}</summary><div dangerouslySetInnerHTML={{ __html: info.description }}/></details>)}
      </div>
    </div>
    <ProductReviews product={product}/>
  </main>;
}
