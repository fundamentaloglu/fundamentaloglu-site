import { redirect } from 'react-router';
import type { Route } from './+types/writing-redirect';

/**
 * Old and alternative addresses for the writing section, sent on with a permanent
 * redirect: /blog and /writing to /yazilar, and /en/blog and /en/yazilar to /en/writing.
 * The rest of the path and the query string are kept.
 */
export function loader({ request }: Route.LoaderArgs) {
	const url = new URL(request.url);
	const english = /^\/en(?:\/|$)/.test(url.pathname);
	const rest = url.pathname.replace(/^\/en(?=\/|$)/, '').replace(/^\/(?:blog|writing|yazilar)(?=\/|$)/, '');

	return redirect(`${english ? '/en/writing' : '/yazilar'}${rest}${url.search}`, 301);
}
