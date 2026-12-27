import { describe, expect, it } from 'vitest';
import { buildMappedReport, type MappingPeriod } from './mapping';
import type { Entry, Program, ReportMapping } from '../types';

function immunizationProgram(): Program {
	return {
		id: 'prog-imunisasi',
		code: 'imunisasi',
		name: 'Imunisasi',
		active: true,
		fields: [
			{ key: 'bcg', label: 'BCG' },
			{ key: 'polio', label: 'Polio' }
		],
		createdAt: '2026-01-01T00:00:00.000Z'
	};
}

function kiaProgram(): Program {
	return {
		id: 'prog-kia',
		code: 'kia',
		name: 'KIA',
		active: true,
		fields: [
			{ key: 'anc1', label: 'ANC K1' },
			{ key: 'anc4', label: 'ANC K4' }
		],
		createdAt: '2026-01-01T00:00:00.000Z'
	};
}

function entry(partial: Partial<Entry> & Pick<Entry, 'programId' | 'date' | 'counts'>): Entry {
	return {
		id: `entry-${partial.programId}-${partial.date}-${Math.random()}`,
		staffId: 'staff-1',
		verified: false,
		createdAt: `${partial.date}T08:00:00.000Z`,
		updatedAt: `${partial.date}T08:00:00.000Z`,
		...partial
	};
}

function period(from: string, to: string): MappingPeriod {
	return { from, to };
}

describe('buildMappedReport', () => {
	it('sums values across every matching entry within the period', () => {
		const imunisasi = immunizationProgram();
		const mapping: ReportMapping = {
			id: 'map-1',
			name: 'Laporan Imunisasi',
			fields: [
				{
					targetKey: 'total_imunisasi',
					label: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: imunisasi.id,
					sourceFieldKeys: ['bcg', 'polio']
				}
			],
			createdAt: '2026-01-01T00:00:00.000Z'
		};
		const entries: Entry[] = [
			entry({ programId: imunisasi.id, date: '2026-01-05', counts: { bcg: 3, polio: 2 } }),
			entry({ programId: imunisasi.id, date: '2026-01-20', counts: { bcg: 1, polio: 4 } }),
			// outside the period, must not be counted
			entry({ programId: imunisasi.id, date: '2025-12-31', counts: { bcg: 100, polio: 100 } })
		];

		const report = buildMappedReport(mapping, [imunisasi], entries, period('2026-01-01', '2026-01-31'));

		expect(report.rows).toEqual([
			{ targetKey: 'total_imunisasi', label: 'Total Imunisasi', value: 10 }
		]);
		expect(report.mappingId).toBe('map-1');
		expect(report.periodFrom).toBe('2026-01-01');
		expect(report.periodTo).toBe('2026-01-31');
	});

	it('includes entries that land exactly on the period boundaries', () => {
		const imunisasi = immunizationProgram();
		const mapping: ReportMapping = {
			id: 'map-boundary',
			name: 'Boundary',
			fields: [
				{
					targetKey: 'total_imunisasi',
					label: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: imunisasi.id,
					sourceFieldKeys: ['bcg']
				}
			],
			createdAt: '2026-01-01T00:00:00.000Z'
		};
		const entries: Entry[] = [
			entry({ programId: imunisasi.id, date: '2026-01-01', counts: { bcg: 1 } }),
			entry({ programId: imunisasi.id, date: '2026-01-31', counts: { bcg: 2 } })
		];

		const report = buildMappedReport(mapping, [imunisasi], entries, period('2026-01-01', '2026-01-31'));

		expect(report.rows[0].value).toBe(3);
	});

	it('copies the value from the latest entry within the period', () => {
		const kia = kiaProgram();
		const mapping: ReportMapping = {
			id: 'map-2',
			name: 'Laporan KIA',
			fields: [
				{
					targetKey: 'anc1',
					label: 'ANC K1 Bulan Ini',
					operation: 'copy',
					sourceProgramId: kia.id,
					sourceFieldKey: 'anc1'
				}
			],
			createdAt: '2026-01-01T00:00:00.000Z'
		};
		const entries: Entry[] = [
			entry({ programId: kia.id, date: '2026-01-05', counts: { anc1: 5 } }),
			entry({ programId: kia.id, date: '2026-01-25', counts: { anc1: 9 } }),
			entry({ programId: kia.id, date: '2026-01-15', counts: { anc1: 7 } })
		];

		const report = buildMappedReport(mapping, [kia], entries, period('2026-01-01', '2026-01-31'));

		expect(report.rows[0].value).toBe(9);
	});

	it('returns the constant value regardless of available entries', () => {
		const mapping: ReportMapping = {
			id: 'map-3',
			name: 'Target Tahunan',
			fields: [
				{
					targetKey: 'target_tahunan',
					label: 'Target Tahunan',
					operation: 'constant',
					constantValue: 1200
				}
			],
			createdAt: '2026-01-01T00:00:00.000Z'
		};

		const report = buildMappedReport(mapping, [], [], period('2026-01-01', '2026-01-31'));

		expect(report.rows[0].value).toBe(1200);
	});

	it('returns zero for a sum field with no matching entries in the period', () => {
		const imunisasi = immunizationProgram();
		const mapping: ReportMapping = {
			id: 'map-4',
			name: 'Kosong',
			fields: [
				{
					targetKey: 'total_imunisasi',
					label: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: imunisasi.id,
					sourceFieldKeys: ['bcg', 'polio']
				}
			],
			createdAt: '2026-01-01T00:00:00.000Z'
		};

		const report = buildMappedReport(mapping, [imunisasi], [], period('2026-01-01', '2026-01-31'));

		expect(report.rows[0].value).toBe(0);
	});

	it('throws when a copy field has no entries to copy from within the period', () => {
		const kia = kiaProgram();
		const mapping: ReportMapping = {
			id: 'map-5',
			name: 'Laporan KIA',
			fields: [
				{
					targetKey: 'anc1',
					label: 'ANC K1 Bulan Ini',
					operation: 'copy',
					sourceProgramId: kia.id,
					sourceFieldKey: 'anc1'
				}
			],
			createdAt: '2026-01-01T00:00:00.000Z'
		};

		expect(() => buildMappedReport(mapping, [kia], [], period('2026-01-01', '2026-01-31'))).toThrow();
	});

	it('throws when a mapping field references a program that does not exist', () => {
		const mapping: ReportMapping = {
			id: 'map-6',
			name: 'Rusak',
			fields: [
				{
					targetKey: 'total_imunisasi',
					label: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: 'does-not-exist',
					sourceFieldKeys: ['bcg']
				}
			],
			createdAt: '2026-01-01T00:00:00.000Z'
		};

		expect(() => buildMappedReport(mapping, [immunizationProgram()], [], period('2026-01-01', '2026-01-31'))).toThrow();
	});

	it('throws when a mapping field references a field key the program does not define', () => {
		const imunisasi = immunizationProgram();
		const mapping: ReportMapping = {
			id: 'map-7',
			name: 'Rusak Field',
			fields: [
				{
					targetKey: 'total_imunisasi',
					label: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: imunisasi.id,
					sourceFieldKeys: ['bcg', 'campak']
				}
			],
			createdAt: '2026-01-01T00:00:00.000Z'
		};

		expect(() =>
			buildMappedReport(mapping, [imunisasi], [], period('2026-01-01', '2026-01-31'))
		).toThrow();
	});

	it('produces one row per mapping field, in declared order', () => {
		const imunisasi = immunizationProgram();
		const kia = kiaProgram();
		const mapping: ReportMapping = {
			id: 'map-8',
			name: 'Gabungan',
			fields: [
				{
					targetKey: 'total_imunisasi',
					label: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: imunisasi.id,
					sourceFieldKeys: ['bcg', 'polio']
				},
				{
					targetKey: 'anc1',
					label: 'ANC K1 Bulan Ini',
					operation: 'copy',
					sourceProgramId: kia.id,
					sourceFieldKey: 'anc1'
				},
				{
					targetKey: 'target_tahunan',
					label: 'Target Tahunan',
					operation: 'constant',
					constantValue: 1200
				}
			],
			createdAt: '2026-01-01T00:00:00.000Z'
		};
		const entries: Entry[] = [
			entry({ programId: imunisasi.id, date: '2026-01-05', counts: { bcg: 3, polio: 2 } }),
			entry({ programId: kia.id, date: '2026-01-10', counts: { anc1: 6 } })
		];

		const report = buildMappedReport(mapping, [imunisasi, kia], entries, period('2026-01-01', '2026-01-31'));

		expect(report.rows.map((row) => row.targetKey)).toEqual(['total_imunisasi', 'anc1', 'target_tahunan']);
		expect(report.rows.map((row) => row.value)).toEqual([5, 6, 1200]);
	});
});
