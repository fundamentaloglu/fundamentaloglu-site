import { useFormSubmission } from '@/hooks/use-form-submission';
import { pocketbaseClient } from '@/lib/pocketbase-client';
import { useLocale } from '@/lib/i18n';
import { copy } from '@/data/copy';
export function ContactForm(){const l=useLocale(),t=copy[l];const f=useFormSubmission({submit:(_v,data)=>{data.set('locale',l);data.set('consent','true');return pocketbaseClient.collection('reader_contacts').create(data);}});return <form className="contact-form" onSubmit={f.onSubmit}><input {...f.honeypotProps}/><label>{t.name}<input name="name" maxLength={200} required/></label><label>{t.email}<input name="email" type="email" required/></label><label>{t.message}<textarea name="message" rows={5} maxLength={5000} required/></label><button className="button" disabled={f.isSubmitting}>{f.isSubmitting?t.sending:t.send}</button>{f.isSuccess&&<p role="status">{t.sent}</p>}{f.isError&&<p role="alert">{t.error}</p>}</form>}
