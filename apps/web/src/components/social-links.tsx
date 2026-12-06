import { Instagram, Facebook, Youtube } from 'lucide-react';

function ThreadsIcon({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
			<path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.781 3.631 2.695 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.452-.625 2.518-1.31 3.275-.904 1.003-2.105 1.547-3.476 1.547-1.146 0-2.229-.355-3.063-1.001-.8-.617-1.246-1.462-1.246-2.388 0-1.805 1.4-3.184 3.498-3.456.41-.05.81-.082 1.199-.098-.276-.497-.414-1.064-.414-1.694 0-.345.043-.69.13-1.034-2.47.052-4.298 1.084-4.298 1.084z" />
		</svg>
	);
}

function XIcon({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
			<path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.29 19.49h2.039L6.486 3.24H4.298l13.313 17.403z" />
		</svg>
	);
}

const socials = [
	{ name: 'Instagram', href: 'https://www.instagram.com/fundamentaloglu/', Icon: Instagram },
	{ name: 'Threads', href: 'https://www.threads.com/@fundamentaloglu', Icon: ThreadsIcon },
	{ name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=100064777308243', Icon: Facebook },
	{ name: 'YouTube', href: 'https://www.youtube.com/@fundamentaloglu', Icon: Youtube },
	{ name: 'X', href: 'https://x.com/fundakli', Icon: XIcon },
];

export function SocialLinks({ className }: { className?: string }) {
	return (
		<nav
			className={`social-links${className ? ` ${className}` : ''}`}
			aria-label="Social media"
		>
			{socials.map(({ name, href, Icon }) => (
				<a key={name} href={href} target="_blank" rel="noopener noreferrer">
					<Icon className="social-icon" />
					<span>{name}</span>
				</a>
			))}
		</nav>
	);
}
