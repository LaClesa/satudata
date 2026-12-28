import { describe, expect, it } from 'vitest';
import { mapEntriesToReport, type MappingPeriod } from './mapping';
import type { Entry, Program, ReportMapping } from '../types';

function immunizationProgram(): Program {
	return {
		id: 'prog-imunisasi',
		name: 'Imunisasi',
		active: true,
		fields: [
			{ key: 'bcg', label: 'BCG' },
			{ key: 'polio', label: 'Polio' }
		]
	};
}

function kiaProgram(): Program {
	return {
		id: 'prog-kia',
		name: 'KIA',
		active: true,
		fields: [
			{ key: 'anc1', label: 'ANC K1' },
			{ key: 'anc4', label: 'ANC K4' }
		]
	};
}

function entry(partial: Partial<Entry> & Pick<Entry, 'programId' | 'date' | 'counts'>): Entry {
	return {
		id: `entry-${partial.programId}-${partial.date}-${Math.random()}`,
		enteredBy: 'staff-1',
		verifiedBy: null,
		verifiedAt: null,
		createdAt: `${partial.date}T08:00:00.000Z`,
		updatedAt: `${partial.date}T08:00:00.000Z`,
		...partial
	};
}

function period(from: string, to: string): MappingPeriod {
	return { from, to };
}

describe('mapEntriesToReport', () => {
	it('sums values across every matching entry within the period', () => {
		const imunisasi = immunizationProgram();
		const mapping: ReportMapping = {
			id: 'map-1',
			name: 'Laporan Imunisasi',
			reportName: 'Laporan Imunisasi',
			period: 'monthly',
			fields: [
				{
					reportField: 'total_imunisasi',
					targetKey: 'total_imunisasi',
					targetLabel: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: imunisasi.id,
					sourceFieldKeys: ['bcg', 'polio']
				}
			]
		};
		const entries: Entry[] = [
			entry({ programId: imunisasi.id, date: '2026-01-05', counts: { bcg: 3, polio: 2 } }),
			entry({ programId: imunisasi.id, date: '2026-01-20', counts: { bcg: 1, polio: 4 } }),
			// outside the period, must not be counted
			entry({ programId: imunisasi.id, date: '2025-12-31', counts: { bcg: 100, polio: 100 } })
		];

		const report = mapEntriesToReport(mapping, entries, period('2026-01-01', '2026-01-31'));

		expect(report.rows).toEqual([{ targetKey: 'total_imunisasi', label: 'Total Imunisasi', value: 10 }]);
	});

	it('includes entries that land exactly on the period boundaries', () => {
		const imunisasi = immunizationProgram();
		const mapping: ReportMapping = {
			id: 'map-boundary',
			name: 'Boundary',
			reportName: 'Boundary',
			period: 'monthly',
			fields: [
				{
					reportField: 'total_imunisasi',
					targetKey: 'total_imunisasi',
					targetLabel: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: imunisasi.id,
					sourceFieldKeys: ['bcg']
				}
			]
		};
		const entries: Entry[] = [
			entry({ programId: imunisasi.id, date: '2026-01-01', counts: { bcg: 1 } }),
			entry({ programId: imunisasi.id, date: '2026-01-31', counts: { bcg: 2 } })
		];

		const report = mapEntriesToReport(mapping, entries, period('2026-01-01', '2026-01-31'));

		expect(report.rows[0].value).toBe(3);
	});

	it('copies the value from the latest entry within the period', () => {
		const kia = kiaProgram();
		const mapping: ReportMapping = {
			id: 'map-2',
			name: 'Laporan KIA',
			reportName: 'Laporan KIA',
			period: 'monthly',
			fields: [
				{
					reportField: 'anc1',
					targetKey: 'anc1',
					targetLabel: 'ANC K1',
					operation: 'copy',
					sourceProgramId: kia.id,
					sourceFieldKeys: ['anc1']
				}
			]
		};
		const entries: Entry[] = [
			entry({ programId: kia.id, date: '2026-01-05', counts: { anc1: 5 } }),
			entry({ programId: kia.id, date: '2026-01-25', counts: { anc1: 9 } }),
			entry({ programId: kia.id, date: '2026-01-15', counts: { anc1: 7 } })
		];

		const report = mapEntriesToReport(mapping, entries, period('2026-01-01', '2026-01-31'));

		expect(report.rows[0].value).toBe(9);
	});

	it('returns the constant value regardless of available entries', () => {
		const mapping: ReportMapping = {
			id: 'map-3',
			name: 'Target Tahunan',
			reportName: 'Target Tahunan',
			period: 'monthly',
			fields: [
				{
					reportField: 'target_tahunan',
					targetKey: 'target_tahunan',
					targetLabel: 'Target Tahunan',
					operation: 'constant',
					sourceProgramId: '',
					sourceFieldKeys: [],
					constantValue: 1200
				}
			]
		};

		const report = mapEntriesToReport(mapping, [], period('2026-01-01', '2026-01-31'));

		expect(report.rows[0].value).toBe(1200);
	});

	it('returns zero for a sum field with no matching entries in the period', () => {
		const imunisasi = immunizationProgram();
		const mapping: ReportMapping = {
			id: 'map-4',
			name: 'Kosong',
			reportName: 'Kosong',
			period: 'monthly',
			fields: [
				{
					reportField: 'total_imunisasi',
					targetKey: 'total_imunisasi',
					targetLabel: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: imunisasi.id,
					sourceFieldKeys: ['bcg', 'polio']
				}
			]
		};

		const report = mapEntriesToReport(mapping, [], period('2026-01-01', '2026-01-31'));

		expect(report.rows[0].value).toBe(0);
	});

	it('returns zero for a copy field with no entries to copy from within the period', () => {
		const kia = kiaProgram();
		const mapping: ReportMapping = {
			id: 'map-5',
			name: 'Laporan KIA',
			reportName: 'Laporan KIA',
			period: 'monthly',
			fields: [
				{
					reportField: 'anc1',
					targetKey: 'anc1',
					targetLabel: 'ANC K1',
					operation: 'copy',
					sourceProgramId: kia.id,
					sourceFieldKeys: ['anc1']
				}
			]
		};

		const report = mapEntriesToReport(mapping, [], period('2026-01-01', '2026-01-31'));

		expect(report.rows[0].value).toBe(0);
	});

	it('throws when a sum field is missing its source program or field keys', () => {
		const mapping: ReportMapping = {
			id: 'map-6',
			name: 'Rusak',
			reportName: 'Rusak',
			period: 'monthly',
			fields: [
				{
					reportField: 'total_imunisasi',
					targetKey: 'total_imunisasi',
					targetLabel: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: '',
					sourceFieldKeys: []
				}
			]
		};

		expect(() => mapEntriesToReport(mapping, [], period('2026-01-01', '2026-01-31'))).toThrow();
	});

	it('throws when a constant field has no constantValue', () => {
		const mapping: ReportMapping = {
			id: 'map-7',
			name: 'Rusak Konstan',
			reportName: 'Rusak Konstan',
			period: 'monthly',
			fields: [
				{
					reportField: 'target_tahunan',
					targetKey: 'target_tahunan',
					targetLabel: 'Target Tahunan',
					operation: 'constant',
					sourceProgramId: '',
					sourceFieldKeys: []
				}
			]
		};

		expect(() => mapEntriesToReport(mapping, [], period('2026-01-01', '2026-01-31'))).toThrow();
	});

	it('produces one row per mapping field, in declared order', () => {
		const imunisasi = immunizationProgram();
		const kia = kiaProgram();
		const mapping: ReportMapping = {
			id: 'map-8',
			name: 'Gabungan',
			reportName: 'Gabungan',
			period: 'monthly',
			fields: [
				{
					reportField: 'total_imunisasi',
					targetKey: 'total_imunisasi',
					targetLabel: 'Total Imunisasi',
					operation: 'sum',
					sourceProgramId: imunisasi.id,
					sourceFieldKeys: ['bcg', 'polio']
				},
				{
					reportField: 'anc1',
					targetKey: 'anc1',
					targetLabel: 'ANC K1',
					operation: 'copy',
					sourceProgramId: kia.id,
					sourceFieldKeys: ['anc1']
				},
				{
					reportField: 'target_tahunan',
					targetKey: 'target_tahunan',
					targetLabel: 'Target Tahunan',
					operation: 'constant',
					sourceProgramId: '',
					sourceFieldKeys: [],
					constantValue: 1200
				}
			]
		};
		const entries: Entry[] = [
			entry({ programId: imunisasi.id, date: '2026-01-05', counts: { bcg: 3, polio: 2 } }),
			entry({ programId: kia.id, date: '2026-01-10', counts: { anc1: 6 } })
		];

		const report = mapEntriesToReport(mapping, entries, period('2026-01-01', '2026-01-31'));

		expect(report.rows.map((row) => row.value)).toEqual([5, 6, 1200]);
	});
});
