import { useEffect } from 'react';
import { Link } from 'react-router';
import { useCart } from '@/hooks/use-ecommerce-cart';
import { useLocale, localizedPath } from '@/lib/i18n';
import { copy } from '@/data/copy';
export function CheckoutResult({success}:{success:boolean}){const l=useLocale(),t=copy[l],{isLoading,clear}=useCart();useEffect(()=>{if(success&&!isLoading)clear();},[success,isLoading,clear]);return <main className="page-shell result-page"><p className="eyebrow">FUNDA MENTALOĞLU</p><h1 className="display">{success?t.thanks:t.cart}</h1><p className="body-copy">{success?t.confirmed:t.cancel}</p><Link className="button" to={localizedPath(l,success?'shop':'cart')}>{success?t.back:t.cart} ↗</Link></main>}
