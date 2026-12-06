import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { useLocale, localizedPath } from '@/lib/i18n';
import { copy } from '@/data/copy';
export function Introduction(){const l=useLocale(),t=copy[l];return <section id="intro" className="editorial-section"><aside className="caption-rail">02 / {l==='tr'?'BİR DAVET':'AN INVITATION'}<span>{t.note}</span></aside><div><h2 className="display whitespace-pre-line">{t.welcome}</h2><p className="body-copy">{t.welcomeText}</p><Link className="text-link" to={localizedPath(l,'about')}>{t.about}<ArrowUpRight size={16}/></Link></div><div className="editorial-mark" aria-hidden="true">f<span>m.</span></div></section>}
