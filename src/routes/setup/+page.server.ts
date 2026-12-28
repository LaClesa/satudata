import { fail, redirect } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { createSession, hashPassword, hasAnyStaff } from '$lib/server/auth';
import { createStaff } from '$lib/server/repository';

const SESSION_COOKIE_NAME = 'satudata_session';

const setupSchema = z
	.object({
		name: z.string().trim().min(1, 'Nama wajib diisi'),
		username: z
			.string()
			.trim()
			.min(3, 'Nama pengguna minimal 3 karakter')
			.regex(/^[a-z0-9_.]+$/, 'Gunakan huruf kecil, angka, titik, dan garis bawah saja'),
		password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
		confirm: z.string()
	})
	.refine((v) => v.password === v.confirm, { message: 'Konfirmasi kata sandi tidak cocok', path: ['confirm'] });

// First run only: once any account exists, accounts are managed at /pengaturan.
export const load: PageServerLoad = () => {
	if (hasAnyStaff()) throw redirect(303, '/login');
	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		if (hasAnyStaff()) throw redirect(303, '/login');

		const formData = await request.formData();
		const name = String(formData.get('name') ?? '');
		const username = String(formData.get('username') ?? '');
		const parsed = setupSchema.safeParse({
			name,
			username,
			password: String(formData.get('password') ?? ''),
			confirm: String(formData.get('confirm') ?? '')
		});
		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Data tidak valid', name, username });
		}

		const admin = createStaff({
			name: parsed.data.name,
			username: parsed.data.username,
			passwordHash: hashPassword(parsed.data.password),
			role: 'admin'
		});

		const session = createSession(admin.id);
		cookies.set(SESSION_COOKIE_NAME, session.id, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: !dev,
			expires: session.expiresAt
		});
		throw redirect(303, '/pengaturan');
	}
};
