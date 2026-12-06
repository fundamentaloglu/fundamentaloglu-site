import type { Route } from './+types/product';
import { getProductByHandle, EcommerceApiError, toPriceUnits } from '@/api/ecommerce-api';
import { seo, absoluteUrl, siteOriginFrom } from '@/lib/seo';
import { ProductDetail } from '@/components/product-detail';
import { languageMeta } from '@/lib/language-meta';
import { localeFromPathname } from '@/lib/i18n';
import { findShopierBook } from '@/data/shopier-books';
export async function loader({params}:Route.LoaderArgs){try{const product=await getProductByHandle(params.handle);if(product.type.value==='subscription')throw new Response('Bulunamadı',{status:404});return {product};}catch(e){if(e instanceof EcommerceApiError&&e.status===404)throw new Response('Bulunamadı',{status:404});throw e;}}
export function meta({matches,location,loaderData}:Route.MetaArgs){if(!loaderData)return seo({matches,location},{title:'Funda Mentaloğlu',description:'Dijital yayınlar',noindex:true});const p=loaderData.product;const book=findShopierBook(p.title);const details=book?.details?.[localeFromPathname(location.pathname)];const description=details?.description||p.seo.description;const image=book?.image||p.seo.image;return [...languageMeta(location.pathname), ...seo({matches,location},{title:p.seo.title,description,image,noindex:p.seo.noindex,jsonLd:{'@context':'https://schema.org','@type':'Product',name:p.title,description,...(image?{image}:{}),offers:{'@type':'Offer',price:toPriceUnits(p.price_in_cents,p.currency_info),priceCurrency:p.currency.toUpperCase(),url:absoluteUrl(siteOriginFrom(matches),location.pathname),availability:p.purchasable?'https://schema.org/InStock':'https://schema.org/OutOfStock'}}})];}
export default function ProductPage({loaderData}:Route.ComponentProps){return <ProductDetail key={loaderData.product.id} product={loaderData.product}/>;}
