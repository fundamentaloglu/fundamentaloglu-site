import type { Route } from './+types/information';
import { seo } from '@/lib/seo';
import { languageMeta } from '@/lib/language-meta';
import { InformationPage } from '@/components/information-page';
import { HumanDesignCalculator } from '@/components/human-design-calculator';
import { HumanDesignReading } from '@/components/human-design-reading';
import { GuideSignup } from '@/components/guide-signup';
import { copy } from '@/data/copy';
import { localeFromPathname, heroImage } from '@/lib/i18n';
export function loader({params}:Route.LoaderArgs){if(!['about','contact','human-design','privacy'].includes(params.section))throw new Response('Bulunamadı',{status:404});return {section:params.section};}
export function meta({matches,location,loaderData}:Route.MetaArgs){const t=copy[localeFromPathname(location.pathname)];const title=loaderData?.section==='about'?t.about:loaderData?.section==='contact'?t.contact:loaderData?.section==='human-design'?t.design:t.privacyTitle;return [...languageMeta(location.pathname), ...seo({matches,location},{title:`${title} — Funda Mentaloğlu`,description:loaderData?.section==='human-design'?t.bodyText:t.footer,image:heroImage})];}
export default function Information({loaderData}:Route.ComponentProps){return loaderData.section==='human-design'?<main><HumanDesignCalculator/><HumanDesignReading/><GuideSignup/></main>:<InformationPage section={loaderData.section}/>;}
