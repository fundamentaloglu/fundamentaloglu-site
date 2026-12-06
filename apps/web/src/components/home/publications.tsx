import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { ProductGrid } from '@/components/product-grid';
import type { ProductListItem } from '@/api/ecommerce-api';
import { copy } from '@/data/copy';
import { useLocale, localizedPath } from '@/lib/i18n';
export function Publications({products}:{products:ProductListItem[]}){const l=useLocale(),t=copy[l];return <section className="publications"><div className="section-heading"><div><p className="eyebrow">03 / {t.shop}</p><h2 className="display">{t.featured}</h2></div><Link className="text-link" to={localizedPath(l,'shop')}>{t.all}<ArrowUpRight size={16}/></Link></div><ProductGrid products={products.slice(0,4)}/></section>}
