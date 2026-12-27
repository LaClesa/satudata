import type { Entry, MappedReport, MappedReportRow, Program, ReportMapping, ReportMappingField } from '../types';

export interface MappingPeriod {
	/** inclusive, YYYY-MM-DD */
	from: string;
	/** inclusive, YYYY-MM-DD */
	to: string;
}

function requireProgram(programsById: Map<string, Program>, programId: string, targetKey: string): Program {
	const program = programsById.get(programId);
	if (!program) {
		throw new Error(`report field "${targetKey}" references unknown program "${programId}"`);
	}
	return program;
}

// Catches a mistyped field key in a mapping config at build time instead of
// letting it silently resolve to 0 in the generated report.
function assertFieldKeysKnown(program: Program, keys: string[], targetKey: string): void {
	const known = new Set(program.fields.map((field) => field.key));
	for (const key of keys) {
		if (!known.has(key)) {
			throw new Error(
				`report field "${targetKey}" references unknown field "${key}" on program "${program.code}"`
			);
		}
	}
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

function resolveFieldValue(
	field: ReportMappingField,
	entries: Entry[],
	programsById: Map<string, Program>
): number {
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
			const program = requireProgram(programsById, field.sourceProgramId, field.targetKey);
			assertFieldKeysKnown(program, field.sourceFieldKeys, field.targetKey);
			return sumField(entries, field.sourceProgramId, field.sourceFieldKeys);
		}
		case 'copy': {
			if (!field.sourceProgramId || !field.sourceFieldKeys || field.sourceFieldKeys.length !== 1) {
				throw new Error(
					`report field "${field.targetKey}" uses copy operation but requires exactly one sourceFieldKey`
				);
			}
			const program = requireProgram(programsById, field.sourceProgramId, field.targetKey);
			assertFieldKeysKnown(program, field.sourceFieldKeys, field.targetKey);
			return copyField(entries, field.sourceProgramId, field.sourceFieldKeys[0]);
		}
		default: {
			const exhaustive: never = field.operation;
			throw new Error(`unknown mapping operation "${String(exhaustive)}"`);
		}
	}
}

export function buildMappedReport(
	mapping: ReportMapping,
	programs: Program[],
	entries: Entry[],
	period: MappingPeriod
): MappedReport {
	if (period.from > period.to) {
		throw new Error(`invalid period: "from" (${period.from}) is after "to" (${period.to})`);
	}

	const programsById = new Map(programs.map((program) => [program.id, program] as const));
	const inRange = entries.filter((entry) => entry.date >= period.from && entry.date <= period.to);

	const rows: MappedReportRow[] = mapping.fields.map((field) => ({
		targetKey: field.targetKey,
		targetLabel: field.targetLabel,
		value: resolveFieldValue(field, inRange, programsById)
	}));

	return {
		mappingId: mapping.id,
		mappingName: mapping.name,
		period: `${period.from}..${period.to}`,
		rows,
		generatedAt: new Date().toISOString()
	};
}
