import { Link } from 'react-router';
import { useLocale, localizedPath } from '@/lib/i18n';
import { copy } from '@/data/copy';
import { openCookiePreferences } from '@/lib/cookie-consent';
import { SocialLinks } from '@/components/social-links';

export function SiteFooter() {
	const l = useLocale(),
		t = copy[l];
	return (
		<footer className="site-footer">
			<div className="footer-inner">
				<div className="footer-top">
					<div>
						<Link to={localizedPath(l)} aria-label="Funda Mentaloğlu">
							<img src="/funda-logo.png" alt="Funda Mentaloğlu" className="brand-logo" />
						</Link>
						<p>{t.footer}</p>
					</div>
					<SocialLinks className="footer-social" />
				</div>
				<div className="footer-bottom">
					<p>
						© 2026 Funda Mentaloğlu · <a href={`mailto:${t.contactEmail}`}>{t.contactEmail}</a>
					</p>
					<nav className="footer-links" aria-label="Footer">
						<Link to={localizedPath(l, l === 'tr' ? 'yazilar' : 'writing')}>{t.writing}</Link>
						<Link to={localizedPath(l, 'about')}>{t.about}</Link>
						<Link to={localizedPath(l, 'contact')}>{t.contact}</Link>
						<Link to={localizedPath(l, 'privacy')}>{t.privacyTitle}</Link>
						<button onClick={openCookiePreferences}>{t.cookies}</button>
					</nav>
				</div>
			</div>
		</footer>
	);
}
