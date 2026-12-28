import { fail, redirect } from '@sveltejs/kit';
import { dev } from '$app/environment';
import type { Actions, PageServerLoad } from './$types';
import { authenticate, createSession, destroySession, hasAnyStaff } from '$lib/server/auth';
import { loginFormSchema } from '$lib/validation';

const SESSION_COOKIE_NAME = 'satudata_session';

export const load: PageServerLoad = ({ locals }) => {
	if (locals.staff) {
		throw redirect(303, '/entri');
	}
	if (!hasAnyStaff()) {
		throw redirect(303, '/setup');
	}
	return {};
};

export const actions: Actions = {
	// Named, because the page also has a logout action and SvelteKit refuses
	// a default action alongside named ones.
	login: async ({ request, cookies }) => {
		const formData = await request.formData();
		const submittedUsername = String(formData.get('username') ?? '');

		const parsed = loginFormSchema.safeParse({
			username: formData.get('username'),
			password: formData.get('password')
		});

		if (!parsed.success) {
			return fail(400, {
				error: 'Nama pengguna dan kata sandi wajib diisi',
				username: submittedUsername
			});
		}

		const staff = authenticate(parsed.data.username, parsed.data.password);
		if (!staff) {
			return fail(400, {
				error: 'Nama pengguna atau kata sandi salah',
				username: parsed.data.username
			});
		}

		const session = createSession(staff.id);
		cookies.set(SESSION_COOKIE_NAME, session.id, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: !dev,
			expires: session.expiresAt
		});

		throw redirect(303, '/entri');
	},

	logout: async ({ cookies }) => {
		const sessionId = cookies.get(SESSION_COOKIE_NAME);
		if (sessionId) {
			destroySession(sessionId);
		}
		cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
		throw redirect(303, '/login');
	}
};
