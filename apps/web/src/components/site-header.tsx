import { Link, NavLink, useLocation, useMatches, useNavigation } from 'react-router';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '@/hooks/use-ecommerce-cart';
import { useDisclosure } from '@/hooks/use-disclosure';
import { useLocale, localizedPath } from '@/lib/i18n';
import { copy } from '@/data/copy';
export function SiteHeader() {
 const locale=useLocale(), t=copy[locale], menu=useDisclosure(), {pathname}=useLocation(), cart=useCart(), navigation=useNavigation();
 const other=locale==='tr'?'en':'tr'; const suffix=pathname.replace(/^\/en(?=\/|$)/,'');
 const links=[['shop',t.shop],['human-design',t.design],[locale==='tr'?'yazilar':'writing',t.writing],['about',t.about],['contact',t.contact]];
 // A writing page that knows its translation links straight to it; other pages keep the path and swap the prefix.
 const matches=useMatches(); const last=matches[matches.length-1] as {loaderData?:{altPath?:string|null},data?:{altPath?:string|null}}|undefined; const knownAlt=(last?.loaderData??last?.data)?.altPath;
 return <header className="site-header"><Link to={localizedPath(locale)} aria-label="Funda Mentaloğlu"><img src="/funda-logo.png" alt="Funda Mentaloğlu" className="brand-logo" /></Link><nav className="desktop-nav" aria-label={t.home}>{links.map(([path,label])=><NavLink key={path} to={localizedPath(locale,path)}>{label}</NavLink>)}</nav><div className="header-actions"><Link className="language" to={knownAlt||(other==='en'?`/en${suffix==='/'?'':suffix}`:suffix||'/')}><span className={locale==='tr'?'selected':''}>TR</span><span className="divider">/</span><span className={locale==='en'?'selected':''}>EN</span></Link><Link to={localizedPath(locale,'cart')} className="cart-link" aria-label={t.cart}><ShoppingBag size={19}/>{!cart.isLoading && cart.lines.length>0 && <span className="cart-count">{cart.lines.length}</span>}</Link><button className="menu-toggle" {...menu.triggerProps} aria-label={menu.isOpen?t.close:t.home}>{menu.isOpen?<X/>:<Menu/>}</button></div>{menu.isOpen&&<nav className="mobile-nav" {...menu.panelProps}>{links.map(([path,label])=><Link key={path} to={localizedPath(locale,path)}>{label}</Link>)}</nav>}{navigation.state!=='idle'&&<div className="navigation-progress"/>}</header>;
}
