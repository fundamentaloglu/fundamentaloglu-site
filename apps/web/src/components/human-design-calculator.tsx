import { useLocale } from '@/lib/i18n';

export function HumanDesignCalculator() {
	const tr = useLocale() === 'tr';
	return (
		<section className="page-shell information">
			<p className="eyebrow">HUMAN DESIGN / BODYGRAPH</p>
			<h1 className="display">Human Design</h1>
			<iframe
				title={tr ? 'Human Design hesaplayıcısı' : 'Human Design calculator'}
				src="/human-design-calculator.html"
				style={{ width: '100%', height: '1200px', border: 0 }}
			/>
		</section>
	);
}
