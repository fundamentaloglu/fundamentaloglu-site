import type { Route } from './+types/checkout-result';
import { seo } from '@/lib/seo';
import { CheckoutResult } from '@/components/checkout-result';
import { copy } from '@/data/copy';
import { localeFromPathname } from '@/lib/i18n';
export function loader({params}:Route.LoaderArgs){if(!['success','cancelled'].includes(params.result))throw new Response('Bulunamadı',{status:404});return {success:params.result==='success'};}
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:copy[localeFromPathname(location.pathname)].thanks,description:'Funda Mentaloğlu',noindex:true});}
export default function CheckoutPage({loaderData}:Route.ComponentProps){return <CheckoutResult success={loaderData.success}/>;}
