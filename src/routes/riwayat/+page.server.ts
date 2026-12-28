import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Program } from '$lib/types';
import { listEntriesByDateRange, getEntryById, getProgram, correctEntry, setEntryVerified } from '$lib/server/repository';
import { entryCorrectionSchema } from '$lib/validation';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function todayString(): string {
	// Date#toISOString() is UTC and shifts the date near midnight WIB; build from local parts instead.
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

function defaultStart(): string {
	const now = new Date();
	now.setDate(now.getDate() - 6);
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

export const load: PageServerLoad = ({ url }) => {
	const startParam = url.searchParams.get('start');
	const endParam = url.searchParams.get('end');

	let start = startParam && DATE_RE.test(startParam) ? startParam : defaultStart();
	let end = endParam && DATE_RE.test(endParam) ? endParam : todayString();

	if (start > end) {
		[start, end] = [end, start];
	}

	const entries = listEntriesByDateRange(start, end)
		.map((entry) => ({ ...entry, program: getProgram(entry.programId) }))
		.filter((entry): entry is typeof entry & { program: Program } => entry.program !== undefined)
		.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

	return { start, end, entries };
};

export const actions: Actions = {
	correct: async ({ request, locals }) => {
		if (!locals.staff) {
			return fail(401, { error: 'Sesi berakhir, silakan masuk kembali.' });
		}

		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');
		const programId = String(formData.get('programId') ?? '');
		const date = String(formData.get('date') ?? '');
		const note = String(formData.get('note') ?? '').trim();

		const existingEntry = getEntryById(id);
		if (!existingEntry) {
			return fail(404, { error: 'Data tidak ditemukan.', id });
		}

		const program = getProgram(programId);
		if (!program) {
			return fail(400, { error: 'Program tidak ditemukan.', id });
		}

		const counts: Record<string, string> = {};
		for (const field of program.fields) {
			counts[field.key] = String(formData.get(`count_${field.key}`) ?? '0');
		}

		const parsed = entryCorrectionSchema.safeParse({ id, programId, date, counts, note });
		if (!parsed.success) {
			return fail(400, {
				error: parsed.error.issues[0]?.message ?? 'Data tidak valid.',
				id
			});
		}

		try {
			correctEntry(parsed.data.id, {
				counts: parsed.data.counts,
				staffId: locals.staff.id,
				notes: parsed.data.note
			});
			return { success: true, id, action: 'correct' };
		} catch {
			return fail(500, { error: 'Gagal menyimpan koreksi. Coba lagi.', id });
		}
	},

	verify: async ({ request, locals }) => {
		if (!locals.staff) {
			return fail(401, { error: 'Sesi berakhir, silakan masuk kembali.' });
		}

		const formData = await request.formData();
		const id = String(formData.get('id') ?? '');

		if (!getEntryById(id)) {
			return fail(404, { error: 'Data tidak ditemukan.', id });
		}

		try {
			setEntryVerified(id, true);
			return { success: true, id, action: 'verify' };
		} catch {
			return fail(500, { error: 'Gagal memverifikasi data.', id });
		}
	}
};
