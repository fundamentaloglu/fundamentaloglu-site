import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { languageMeta } from '@/lib/language-meta';
import { localeFromPathname, heroImage } from '@/lib/i18n';
import { copy } from '@/data/copy';
import { getProducts, EcommerceApiError } from '@/api/ecommerce-api';
import { Link } from 'react-router';
import { useLocale as useLocaleK, localizedPath } from '@/lib/i18n';
import { Hero } from '@/components/home/hero';
import { Publications } from '@/components/home/publications';
import { GuideSignup } from '@/components/guide-signup';
import { HumanDesignReading } from '@/components/human-design-reading';
import { Nazifa } from '@/components/home/nazifa';
export async function loader(){try{return await getProducts({limit:4,exclude_types:'subscription',sort_by:'order',order:'ASC'});}catch(e){if(e instanceof EcommerceApiError&&e.status===404)throw new Response('Bulunamadı',{status:404});throw e;}}
export function meta({ matches, location }: Route.MetaArgs) {const t=copy[localeFromPathname(location.pathname)];return [...languageMeta(location.pathname), ...seo({matches,location},{title:`Funda Mentaloğlu — ${t.title} ${t.italic}`,description:t.intro,image:heroImage,jsonLd:[{'@context':'https://schema.org','@type':'WebSite',name:'Funda Mentaloğlu'},{'@context':'https://schema.org','@type':'Person',name:'Funda Mentaloğlu',jobTitle:'Yazar'}]})];}
function KHome({products}: {products:any}){const l=useLocaleK();const tr=l==='tr';
return <main className="k-page"><section className="k-welcome"><img className="k-welcome-photo" src="/funda-giris.jpg" width={720} height={1600} alt={tr?'Yazar Funda Mentaloğlu portresi':'Portrait of author Funda Mentaloğlu'}/><div><p className="eyebrow">{tr?'HOŞ GELDİN':'WELCOME'}</p><h1 className="display">{tr?'İşte kendiyle kavgalı biri daha. Kulübe hoş geldin.':'One more person at war with themselves. Welcome to the club.'}</h1><p className="body-copy">{tr?'Ben Funda Mentaloğlu. İlişkileri ve modern hayatı keskin bir mizahla anlatan yazar Zehra Serap Azbay’ın kalem adıyım.':'I am Funda Mentaloğlu, the pen name of author Zehra Serap Azbay, who writes about relationships and modern life with a sharp sense of humour.'}</p><Link className="text-link" to={localizedPath(l,'about')}>{tr?'Beni tanı →':'About me →'}</Link></div></section>
<div className="k-cols"><div className="k-main"><Publications products={products}/><section className="k-entry"><p className="eyebrow">HUMAN DESIGN</p><h2 className="display"><Link to={localizedPath(l,'human-design')}>{tr?'Kendi haritanı okumayı öğren':'Learn to read your own chart'}</Link></h2><p className="body-copy">{tr?'Ücretsiz harita hesaplayıcı, rehber kitapçık ve birebir canlı okuma.':'A free chart calculator, a starter guide and a one-to-one live reading.'}</p><Link className="text-link" to={localizedPath(l,'human-design')}>{tr?'Devamı →':'Read more →'}</Link></section></div>
<aside className="k-side"><section><h3>{tr?'Hakkımda':'About'}</h3><p>{tr?'Beş roman yazdı, beş yıl dünyayı gezdi. Şimdi kitaplarını ve Human Design çalışmalarını burada paylaşıyor.':'Five novels, five years on the road. Books and Human Design work live here now.'}</p><Link className="text-link" to={localizedPath(l,'about')}>{tr?'Devamı →':'More →'}</Link></section><section><GuideSignup/></section></aside></div></main>;}
export default function HomePage({loaderData}: Route.ComponentProps){const p=(Array.isArray(loaderData)?loaderData:(loaderData as any)?.products)??[];return <KHome products={p}/>;}