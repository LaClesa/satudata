import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { listReportMappings, listEntriesByDateRange } from '$lib/server/repository';
import { mapEntriesToReport } from '$lib/server/mapping';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function todayString(): string {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

function firstOfMonthString(): string {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	return `${year}-${month}-01`;
}

export const load: PageServerLoad = () => {
	const mappings = listReportMappings();
	return {
		mappings,
		defaultStart: firstOfMonthString(),
		defaultEnd: todayString()
	};
};

export const actions: Actions = {
	preview: async ({ request }) => {
		const formData = await request.formData();
		const mappingId = String(formData.get('mappingId') ?? '');
		const start = String(formData.get('start') ?? '');
		const end = String(formData.get('end') ?? '');

		const mapping = listReportMappings().find((candidate) => candidate.id === mappingId);
		if (!mapping) {
			return fail(400, { error: 'Pilih format laporan yang tersedia.', mappingId, start, end });
		}
		if (!DATE_RE.test(start) || !DATE_RE.test(end)) {
			return fail(400, { error: 'Tanggal tidak valid.', mappingId, start, end });
		}
		if (start > end) {
			return fail(400, {
				error: 'Tanggal mulai harus sebelum atau sama dengan tanggal akhir.',
				mappingId,
				start,
				end
			});
		}

		const entries = listEntriesByDateRange(start, end);
		const report = mapEntriesToReport(mapping, entries, { from: start, to: end });

		return { success: true as const, mappingId, start, end, report };
	}
};
