import type { Handle } from '@sveltejs/kit';
import { getStaffForSession } from '$lib/server/auth';

// Must match the cookie name auth.ts uses when writing the session cookie.
const SESSION_COOKIE_NAME = 'satudata_session';

export const handle: Handle = async ({ event, resolve }) => {
	const sessionId = event.cookies.get(SESSION_COOKIE_NAME);
	event.locals.staff = sessionId ? getStaffForSession(sessionId) : null;
	return resolve(event);
};
