import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	listPrograms,
	getProgram,
	getEntryByProgramAndDate,
	upsertEntry
} from '$lib/server/repository';
import { entryFormSchema } from '$lib/validation';

function todayString(): string {
	// Date#toISOString() is UTC and shifts the date near midnight WIB; build from local parts instead.
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

export const load: PageServerLoad = () => {
	const date = todayString();
	const programs = listPrograms();
	const entries = programs.map((program) => ({
		program,
		entry: getEntryByProgramAndDate(program.id, date)
	}));
	return { date, entries };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.staff) {
			return fail(401, { error: 'Sesi berakhir, silakan masuk kembali.' });
		}

		const formData = await request.formData();
		const programId = String(formData.get('programId') ?? '');
		const date = String(formData.get('date') ?? '');

		const program = getProgram(programId);
		if (!program) {
			return fail(400, { error: 'Program tidak ditemukan.', programId });
		}

		const counts: Record<string, string> = {};
		for (const field of program.fields) {
			counts[field.key] = String(formData.get(`count_${field.key}`) ?? '0');
		}

		const parsed = entryFormSchema.safeParse({ programId, date, counts });
		if (!parsed.success) {
			return fail(400, {
				error: parsed.error.issues[0]?.message ?? 'Data tidak valid.',
				programId
			});
		}

		try {
			upsertEntry({
				programId: parsed.data.programId,
				date: parsed.data.date,
				counts: parsed.data.counts,
				staffId: locals.staff.id
			});
			return { success: true, programId };
		} catch {
			return fail(500, { error: 'Gagal menyimpan data. Coba lagi.', programId });
		}
	}
};
