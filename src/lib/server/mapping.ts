import type { Entry, MappedReport, MappedReportRow, ReportMapping, ReportMappingField } from '../types';

export interface MappingPeriod {
	/** inclusive, YYYY-MM-DD */
	from: string;
	/** inclusive, YYYY-MM-DD */
	to: string;
}

function sumField(entries: Entry[], programId: string, fieldKeys: string[]): number {
	let total = 0;
	for (const entry of entries) {
		if (entry.programId !== programId) continue;
		for (const key of fieldKeys) {
			total += entry.counts[key] ?? 0;
		}
	}
	return total;
}

// "copy" is for point-in-time figures (e.g. stock on hand) where summing
// across days would double-count; it takes the most recent day's value instead.
function copyField(entries: Entry[], programId: string, fieldKey: string): number {
	const matching = entries.filter((entry) => entry.programId === programId);
	if (matching.length === 0) return 0;
	const latest = matching.reduce((a, b) => (a.date >= b.date ? a : b));
	return latest.counts[fieldKey] ?? 0;
}

function resolveFieldValue(field: ReportMappingField, entries: Entry[]): number {
	switch (field.operation) {
		case 'constant': {
			if (field.constantValue === undefined) {
				throw new Error(`report field "${field.targetKey}" uses constant operation but has no constantValue`);
			}
			return field.constantValue;
		}
		case 'sum': {
			if (!field.sourceProgramId || !field.sourceFieldKeys || field.sourceFieldKeys.length === 0) {
				throw new Error(
					`report field "${field.targetKey}" uses sum operation but is missing sourceProgramId or sourceFieldKeys`
				);
			}
			return sumField(entries, field.sourceProgramId, field.sourceFieldKeys);
		}
		case 'copy': {
			if (!field.sourceProgramId || !field.sourceFieldKeys || field.sourceFieldKeys.length === 0) {
				throw new Error(
					`report field "${field.targetKey}" uses copy operation but is missing sourceProgramId or sourceFieldKeys`
				);
			}
			return copyField(entries, field.sourceProgramId, field.sourceFieldKeys[0]);
		}
		default: {
			const exhaustive: never = field.operation;
			throw new Error(`unknown mapping operation "${String(exhaustive)}"`);
		}
	}
}

export function mapEntriesToReport(mapping: ReportMapping, entries: Entry[], period: MappingPeriod): MappedReport {
	if (period.from > period.to) {
		throw new Error(`invalid period: "from" (${period.from}) is after "to" (${period.to})`);
	}

	const inRange = entries.filter((entry) => entry.date >= period.from && entry.date <= period.to);

	const rows: MappedReportRow[] = mapping.fields.map((field) => ({
		targetKey: field.targetKey,
		label: field.targetLabel,
		value: resolveFieldValue(field, inRange)
	}));

	return {
		mappingId: mapping.id,
		mappingName: mapping.name,
		periodFrom: period.from,
		periodTo: period.to,
		rows,
		generatedAt: new Date().toISOString()
	};
}
