import type { Route } from './+types/cart';
import { seo } from '@/lib/seo';
import { copy } from '@/data/copy';
import { localeFromPathname } from '@/lib/i18n';
import { CartContent } from '@/components/cart-content';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:copy[localeFromPathname(location.pathname)].cart,description:'Funda Mentaloğlu',noindex:true});}
export default function Cart(){return <CartContent/>;}
