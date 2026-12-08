import { ArrowUpRight } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { copy } from '@/data/copy';

const BOOKING_URL = 'https://www.shopier.com/53800342';

export function HumanDesignReading() {
	const l = useLocale();
	const t = copy[l];
	return (
		<section className="section reading-section">
			<div className="section-head">
				<p className="eyebrow">{l === 'tr' ? 'CANLI OKUMA · ONLINE' : 'LIVE READING · ONLINE'}</p>
			</div>
			<div className="section-body">
				<h2 className="display">{t.readingTitle}</h2>
				<p className="prose">{t.readingText}</p>
				<p className="reading-price">{l === 'tr' ? '5.500 TL · 60 dakika · online' : '5,500 TL (about 100 USD) · 60 minutes · online'}</p>
				<a className="button" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
					{t.readingButton}
					<ArrowUpRight size={18} />
				</a>
				<small className="reading-note">{l === 'tr' ? 'Ödemeden sonra indireceğin dosyada randevu linki yer alır.' : 'After payment, the file you download contains your booking link.'}</small>
			</div>
		</section>
	);
}
