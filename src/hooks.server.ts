import { redirect, type Handle } from '@sveltejs/kit';
import { getStaffForSession } from '$lib/server/auth';

// Must match the cookie name auth.ts uses when writing the session cookie.
const SESSION_COOKIE_NAME = 'satudata_session';

// The only pages open without a session: signing in, and creating the
// first admin on a fresh install (which refuses once any account exists).
const PUBLIC_PATHS = new Set(['/login', '/setup']);

export const handle: Handle = async ({ event, resolve }) => {
	const sessionId = event.cookies.get(SESSION_COOKIE_NAME);
	event.locals.staff = sessionId ? getStaffForSession(sessionId) : null;

	const path = event.url.pathname;
	if (path === '/') {
		throw redirect(303, event.locals.staff ? '/entri' : '/login');
	}
	// Page loads read patient-count data, so every page needs a session,
	// not only the form actions.
	if (!event.locals.staff && !PUBLIC_PATHS.has(path)) {
		throw redirect(303, '/login');
	}
	return resolve(event);
};
