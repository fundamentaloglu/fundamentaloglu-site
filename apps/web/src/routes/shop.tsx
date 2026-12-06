import type { Route } from './+types/shop';
import { getProducts, EcommerceApiError } from '@/api/ecommerce-api';
import { seo } from '@/lib/seo';
import { languageMeta } from '@/lib/language-meta';
import { copy } from '@/data/copy';
import { localeFromPathname, heroImage, useLocale } from '@/lib/i18n';
import { ProductGrid } from '@/components/product-grid';
export async function loader(){try{return await getProducts({limit:200,exclude_types:'subscription',sort_by:'order',order:'ASC'});}catch(e){if(e instanceof EcommerceApiError&&e.status===404)throw new Response('Bulunamadı',{status:404});throw e;}}
export function meta({matches,location}:Route.MetaArgs){const t=copy[localeFromPathname(location.pathname)];return [...languageMeta(location.pathname), ...seo({matches,location},{title:`${t.shop} — Funda Mentaloğlu`,description:t.featured,image:heroImage,jsonLd:{'@context':'https://schema.org','@type':'CollectionPage',name:t.shop}})];}
export default function Shop({loaderData}:Route.ComponentProps){const t=copy[useLocale()];return <main className="page-shell"><p className="eyebrow">FUNDA MENTALOĞLU / {t.shop}</p><h1 className="display">{t.featured}</h1><section className="k-books"><h2 className="display k-sub">{useLocale()==='tr'?'Dijital kitaplar':'Digital books'}</h2><p className="body-copy k-sub-note">{useLocale()==='tr'?'Ödeme Shopier üzerinden yapılır, dosyalar ödemeden sonra teslim edilir.':'Payment is handled by Shopier; files are delivered after payment.'}</p><ProductGrid products={loaderData.products}/></section><p className="catalog-note" style={{textAlign:'center',marginTop:'40px'}}>{t.comingSoon}</p></main>;}
