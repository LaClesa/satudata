import { error, fail } from '@sveltejs/kit';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import {
	listPrograms,
	createProgram,
	updateProgram,
	deleteProgram,
	listReportMappings,
	createReportMapping,
	updateReportMapping,
	deleteReportMapping,
	listStaff,
	createStaffAccount,
	updateStaffAccount,
	deleteStaffAccount
} from '$lib/server/repository';
import { hashPassword } from '$lib/server/auth';

const fieldKeyPattern = /^[a-z0-9_]+$/;

const programFieldSchema = z.object({
	key: z
		.string()
		.trim()
		.min(1, 'Kunci kolom wajib diisi')
		.max(50)
		.regex(fieldKeyPattern, 'Kunci kolom hanya boleh huruf kecil, angka, dan garis bawah'),
	label: z.string().trim().min(1, 'Label kolom wajib diisi').max(100)
});

const programSchema = z
	.object({
		name: z.string().trim().min(1, 'Nama program wajib diisi').max(100),
		fields: z.array(programFieldSchema).min(1, 'Minimal satu kolom data')
	})
	.refine((value) => new Set(value.fields.map((field) => field.key)).size === value.fields.length, {
		message: 'Kunci kolom tidak boleh berulang',
		path: ['fields']
	});

const reportSourceSchema = z.object({
	programId: z.string().min(1, 'Pilih program sumber'),
	field: z.string().min(1, 'Pilih kolom sumber')
});

const reportFieldSchema = z.object({
	key: z
		.string()
		.trim()
		.min(1, 'Kunci baris wajib diisi')
		.max(50)
		.regex(fieldKeyPattern, 'Kunci baris hanya boleh huruf kecil, angka, dan garis bawah'),
	label: z.string().trim().min(1, 'Label baris wajib diisi').max(150),
	sources: z.array(reportSourceSchema).min(1, 'Minimal satu sumber data')
});

const mappingSchema = z
	.object({
		name: z.string().trim().min(1, 'Nama format laporan wajib diisi').max(150),
		fields: z.array(reportFieldSchema).min(1, 'Minimal satu baris laporan')
	})
	.refine((value) => new Set(value.fields.map((field) => field.key)).size === value.fields.length, {
		message: 'Kunci baris tidak boleh berulang',
		path: ['fields']
	});

const staffCreateSchema = z.object({
	username: z
		.string()
		.trim()
		.toLowerCase()
		.min(3, 'Nama pengguna minimal 3 karakter')
		.max(50)
		.regex(/^[a-z0-9._-]+$/, 'Gunakan huruf kecil, angka, titik, garis bawah, atau tanda hubung'),
	name: z.string().trim().min(1, 'Nama wajib diisi').max(100),
	role: z.enum(['admin', 'staff']),
	password: z.string().min(8, 'Kata sandi minimal 8 karakter')
});

const staffUpdateSchema = z.object({
	id: z.string().min(1),
	name: z.string().trim().min(1, 'Nama wajib diisi').max(100),
	role: z.enum(['admin', 'staff']),
	password: z.union([z.string().min(8, 'Kata sandi minimal 8 karakter'), z.literal('')])
});

function parseJsonArray(value: FormDataEntryValue | null): unknown[] {
	if (typeof value !== 'string' || value.trim() === '') return [];
	try {
		const parsed: unknown = JSON.parse(value);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

function firstIssueMessage(issues: { message: string }[]): string {
	return issues[0]?.message ?? 'Data tidak valid';
}

function assertAdmin(locals: App.Locals) {
	if (locals.staff?.role !== 'admin') {
		throw error(403, 'Hanya admin yang dapat mengubah pengaturan');
	}
}

export const load: PageServerLoad = ({ locals }) => {
	assertAdmin(locals);
	return {
		programs: listPrograms(),
		mappings: listReportMappings(),
		staff: listStaff().map((member) => ({
			id: member.id,
			username: member.username,
			name: member.name,
			role: member.role
		})),
		currentStaffId: locals.staff.id
	};
};

export const actions: Actions = {
	createProgram: async ({ request, locals }) => {
		assertAdmin(locals);
		const formData = await request.formData();
		const name = String(formData.get('name') ?? '');
		const fields = parseJsonArray(formData.get('fieldsJson'));
		const parsed = programSchema.safeParse({ name, fields });
		if (!parsed.success) {
			return fail(400, { programError: firstIssueMessage(parsed.error.issues) });
		}
		try {
			createProgram(parsed.data);
		} catch (err) {
			return fail(400, { programError: err instanceof Error ? err.message : 'Gagal menyimpan program' });
		}
		return { programSuccess: true };
	},

	updateProgram: async ({ request, locals }) => {
		assertAdmin(locals);
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		const name = String(formData.get('name') ?? '');
		const fields = parseJsonArray(formData.get('fieldsJson'));
		if (!id) return fail(400, { programError: 'Program tidak ditemukan' });
		const parsed = programSchema.safeParse({ name, fields });
		if (!parsed.success) {
			return fail(400, { programError: firstIssueMessage(parsed.error.issues) });
		}
		try {
			updateProgram(id, parsed.data);
		} catch (err) {
			return fail(400, { programError: err instanceof Error ? err.message : 'Gagal menyimpan program' });
		}
		return { programSuccess: true };
	},

	deleteProgram: async ({ request, locals }) => {
		assertAdmin(locals);
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		if (!id) return fail(400, { programError: 'Program tidak ditemukan' });
		try {
			deleteProgram(id);
		} catch (err) {
			return fail(400, {
				programError:
					err instanceof Error ? err.message : 'Program tidak dapat dihapus karena masih digunakan'
			});
		}
		return { programSuccess: true };
	},

	createMapping: async ({ request, locals }) => {
		assertAdmin(locals);
		const formData = await request.formData();
		const name = String(formData.get('name') ?? '');
		const fields = parseJsonArray(formData.get('fieldsJson'));
		const parsed = mappingSchema.safeParse({ name, fields });
		if (!parsed.success) {
			return fail(400, { mappingError: firstIssueMessage(parsed.error.issues) });
		}
		try {
			createReportMapping(parsed.data);
		} catch (err) {
			return fail(400, {
				mappingError: err instanceof Error ? err.message : 'Gagal menyimpan format laporan'
			});
		}
		return { mappingSuccess: true };
	},

	updateMapping: async ({ request, locals }) => {
		assertAdmin(locals);
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		const name = String(formData.get('name') ?? '');
		const fields = parseJsonArray(formData.get('fieldsJson'));
		if (!id) return fail(400, { mappingError: 'Format laporan tidak ditemukan' });
		const parsed = mappingSchema.safeParse({ name, fields });
		if (!parsed.success) {
			return fail(400, { mappingError: firstIssueMessage(parsed.error.issues) });
		}
		try {
			updateReportMapping(id, parsed.data);
		} catch (err) {
			return fail(400, {
				mappingError: err instanceof Error ? err.message : 'Gagal menyimpan format laporan'
			});
		}
		return { mappingSuccess: true };
	},

	deleteMapping: async ({ request, locals }) => {
		assertAdmin(locals);
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		if (!id) return fail(400, { mappingError: 'Format laporan tidak ditemukan' });
		try {
			deleteReportMapping(id);
		} catch (err) {
			return fail(400, {
				mappingError: err instanceof Error ? err.message : 'Gagal menghapus format laporan'
			});
		}
		return { mappingSuccess: true };
	},

	createStaff: async ({ request, locals }) => {
		assertAdmin(locals);
		const formData = await request.formData();
		const raw = {
			username: String(formData.get('username') ?? ''),
			name: String(formData.get('name') ?? ''),
			role: String(formData.get('role') ?? ''),
			password: String(formData.get('password') ?? '')
		};
		const parsed = staffCreateSchema.safeParse(raw);
		if (!parsed.success) {
			return fail(400, { staffError: firstIssueMessage(parsed.error.issues) });
		}
		try {
			const passwordHash = await hashPassword(parsed.data.password);
			createStaffAccount({
				username: parsed.data.username,
				name: parsed.data.name,
				role: parsed.data.role,
				passwordHash
			});
		} catch (err) {
			return fail(400, { staffError: err instanceof Error ? err.message : 'Gagal menyimpan pengguna' });
		}
		return { staffSuccess: true };
	},

	updateStaff: async ({ request, locals }) => {
		assertAdmin(locals);
		const formData = await request.formData();
		const raw = {
			id: String(formData.get('id') ?? ''),
			name: String(formData.get('name') ?? ''),
			role: String(formData.get('role') ?? ''),
			password: String(formData.get('password') ?? '')
		};
		const parsed = staffUpdateSchema.safeParse(raw);
		if (!parsed.success) {
			return fail(400, { staffError: firstIssueMessage(parsed.error.issues) });
		}
		const existing = listStaff().find((member) => member.id === parsed.data.id);
		if (!existing) return fail(400, { staffError: 'Pengguna tidak ditemukan' });
		if (existing.role === 'admin' && parsed.data.role === 'staff') {
			const adminCount = listStaff().filter((member) => member.role === 'admin').length;
			if (adminCount <= 1) {
				return fail(400, { staffError: 'Tidak dapat menurunkan peran admin terakhir' });
			}
		}
		try {
			const passwordHash = parsed.data.password ? await hashPassword(parsed.data.password) : undefined;
			updateStaffAccount(parsed.data.id, {
				name: parsed.data.name,
				role: parsed.data.role,
				...(passwordHash ? { passwordHash } : {})
			});
		} catch (err) {
			return fail(400, { staffError: err instanceof Error ? err.message : 'Gagal menyimpan pengguna' });
		}
		return { staffSuccess: true };
	},

	deleteStaff: async ({ request, locals }) => {
		assertAdmin(locals);
		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		if (!id) return fail(400, { staffError: 'Pengguna tidak ditemukan' });
		if (id === locals.staff?.id) {
			return fail(400, { staffError: 'Tidak dapat menghapus akun yang sedang digunakan' });
		}
		const existing = listStaff().find((member) => member.id === id);
		if (!existing) return fail(400, { staffError: 'Pengguna tidak ditemukan' });
		if (existing.role === 'admin') {
			const adminCount = listStaff().filter((member) => member.role === 'admin').length;
			if (adminCount <= 1) {
				return fail(400, { staffError: 'Tidak dapat menghapus admin terakhir' });
			}
		}
		try {
			deleteStaffAccount(id);
		} catch (err) {
			return fail(400, { staffError: err instanceof Error ? err.message : 'Gagal menghapus pengguna' });
		}
		return { staffSuccess: true };
	}
};
