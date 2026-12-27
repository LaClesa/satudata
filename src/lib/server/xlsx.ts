import * as XLSX from 'xlsx';
import type { MappedReport } from '../types';

const SHEET_NAME_INVALID_CHARS = /[\\/?*[\]:]/g;
const EXCEL_SHEET_NAME_MAX_LENGTH = 31;

function sanitizeSheetName(name: string): string {
	const cleaned = name.replace(SHEET_NAME_INVALID_CHARS, ' ').trim();
	return (cleaned || 'Laporan').slice(0, EXCEL_SHEET_NAME_MAX_LENGTH);
}

export function buildReportWorkbook(report: MappedReport): Buffer {
	const header = ['Kode', 'Indikator', 'Nilai'];
	const dataRows = report.rows.map((row) => [row.targetKey, row.label, row.value]);
	const aoa: (string | number)[][] = [
		[report.mappingName],
		[`Periode: ${report.periodFrom} s.d. ${report.periodTo}`],
		[],
		header,
		...dataRows
	];

	const sheet = XLSX.utils.aoa_to_sheet(aoa);
	sheet['!cols'] = [{ wch: 20 }, { wch: 40 }, { wch: 14 }];

	const workbook = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(workbook, sheet, sanitizeSheetName(report.mappingName));

	return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
}
