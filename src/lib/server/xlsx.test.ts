import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import { buildReportWorkbook } from './xlsx';
import type { MappedReport } from '../types';

function sampleReport(): MappedReport {
	return {
		mappingId: 'map-1',
		mappingName: 'Laporan Bulanan Puskesmas',
		periodFrom: '2026-01-01',
		periodTo: '2026-01-31',
		rows: [
			{ targetKey: 'total_imunisasi', label: 'Total Imunisasi', value: 42 },
			{ targetKey: 'anc1', label: 'ANC K1 Bulan Ini', value: 7 },
			{ targetKey: 'target_tahunan', label: 'Target Tahunan', value: 1200 }
		],
		generatedAt: '2026-02-01T00:00:00.000Z'
	};
}

function nonBlankRows(sheet: XLSX.WorkSheet): unknown[][] {
	const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
	return data.filter((row) => row.length > 0);
}

describe('buildReportWorkbook', () => {
	it('produces a single sheet named after the report', () => {
		const buffer = buildReportWorkbook(sampleReport());
		const workbook = XLSX.read(buffer, { type: 'buffer' });

		expect(workbook.SheetNames).toEqual(['Laporan Bulanan Puskesmas']);
	});

	it('writes title, period, header, and data rows in order with correct values', () => {
		const buffer = buildReportWorkbook(sampleReport());
		const workbook = XLSX.read(buffer, { type: 'buffer' });
		const sheet = workbook.Sheets[workbook.SheetNames[0]];
		const rows = nonBlankRows(sheet);

		expect(rows[0]).toEqual(['Laporan Bulanan Puskesmas']);
		expect(rows[1]).toEqual(['Periode: 2026-01-01 s.d. 2026-01-31']);
		expect(rows[2]).toEqual(['Kode', 'Indikator', 'Nilai']);
		expect(rows[3]).toEqual(['total_imunisasi', 'Total Imunisasi', 42]);
		expect(rows[4]).toEqual(['anc1', 'ANC K1 Bulan Ini', 7]);
		expect(rows[5]).toEqual(['target_tahunan', 'Target Tahunan', 1200]);
	});

	it('produces an empty data section when there are no rows', () => {
		const report = sampleReport();
		report.rows = [];
		const buffer = buildReportWorkbook(report);
		const workbook = XLSX.read(buffer, { type: 'buffer' });
		const sheet = workbook.Sheets[workbook.SheetNames[0]];
		const rows = nonBlankRows(sheet);

		expect(rows).toEqual([
			['Laporan Bulanan Puskesmas'],
			['Periode: 2026-01-01 s.d. 2026-01-31'],
			['Kode', 'Indikator', 'Nilai']
		]);
	});

	it('sanitizes sheet names with characters Excel forbids', () => {
		const report = sampleReport();
		report.mappingName = 'Laporan: KIA/Imunisasi [2026]';
		const buffer = buildReportWorkbook(report);
		const workbook = XLSX.read(buffer, { type: 'buffer' });

		expect(workbook.SheetNames[0]).not.toMatch(/[\\/?*[\]:]/);
	});

	it('truncates sheet names longer than Excel\'s 31 character limit', () => {
		const report = sampleReport();
		report.mappingName = 'A'.repeat(50);
		const buffer = buildReportWorkbook(report);
		const workbook = XLSX.read(buffer, { type: 'buffer' });

		expect(workbook.SheetNames[0].length).toBeLessThanOrEqual(31);
	});

	it('falls back to a default sheet name when the mapping name is blank', () => {
		const report = sampleReport();
		report.mappingName = '   ';
		const buffer = buildReportWorkbook(report);
		const workbook = XLSX.read(buffer, { type: 'buffer' });

		expect(workbook.SheetNames[0]).toBe('Laporan');
	});
});
