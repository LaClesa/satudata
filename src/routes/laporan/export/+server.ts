import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listReportMappings, listEntriesByDateRange } from '$lib/server/repository';
import { mapEntriesToReport } from '$lib/server/mapping';
import { buildReportWorkbook } from '$lib/server/xlsx';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const GET: RequestHandler = ({ url, locals }) => {
	if (!locals.staff) {
		throw error(401, 'Silakan masuk terlebih dahulu.');
	}

	const mappingId = url.searchParams.get('mappingId') ?? '';
	const start = url.searchParams.get('start') ?? '';
	const end = url.searchParams.get('end') ?? '';

	const mapping = listReportMappings().find((candidate) => candidate.id === mappingId);
	if (!mapping) {
		throw error(404, 'Format laporan tidak ditemukan.');
	}
	if (!DATE_RE.test(start) || !DATE_RE.test(end) || start > end) {
		throw error(400, 'Rentang tanggal tidak valid.');
	}

	const entries = listEntriesByDateRange(start, end);
	const report = mapEntriesToReport(mapping, entries, { from: start, to: end });
	const workbook = buildReportWorkbook(report);

	return new Response(new Uint8Array(workbook), {
		headers: {
			'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${mapping.id}_${start}_${end}.xlsx"`
		}
	});
};
