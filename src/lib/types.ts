// Shared domain types used by both server and client code.
// Dates are stored as plain ISO strings (YYYY-MM-DD for calendar dates,
// full ISO for timestamps) because SQLite has no native date type and
// comparing strings lexicographically already sorts correctly for ISO format.

export type Role = 'admin' | 'staff';

export interface Staff {
	id: string;
	username: string;
	name: string;
	role: Role;
	passwordHash: string;
	createdAt: string;
}

/** One countable field within a program's daily register, e.g. "kunjungan_baru". */
export interface ProgramField {
	key: string;
	label: string;
	unit?: string;
}

/** A vertical reporting program (Posyandu, Imunisasi, KIA, ...) as recorded locally. */
export interface Program {
	id: string;
	name: string;
	description?: string;
	fields: ProgramField[];
	// soft-disabled programs stay for historical entries but are hidden from new entry forms
	active: boolean;
}

export interface EntryCounts {
	[fieldKey: string]: number;
}

/** A single day's recorded counts for one program, entered once and reused by every mapped report. */
export interface Entry {
	id: string;
	programId: string;
	date: string;
	counts: EntryCounts;
	enteredBy: string;
	// set once a second staff member confirms the figures; null until then
	verifiedBy: string | null;
	verifiedAt: string | null;
	note?: string;
	createdAt: string;
	updatedAt: string;
}

export type MappingOperation = 'sum' | 'copy' | 'constant';

/**
 * Describes how one field of a target report is derived from program entries.
 * "sum"/"copy" read sourceFieldKeys off sourceProgramId; "constant" ignores both
 * and always emits constantValue (used for report fields with no local source,
 * e.g. a fixed facility code column).
 */
export interface ReportMappingField {
	reportField: string;
	sourceProgramId: string;
	sourceFieldKeys: string[];
	operation: MappingOperation;
	constantValue?: number;
}

/** The full recipe for turning entries into one national/vertical report's shape. */
export interface ReportMapping {
	id: string;
	reportName: string;
	description?: string;
	period: 'daily' | 'monthly';
	fields: ReportMappingField[];
}

export interface MappedReportRow {
	reportField: string;
	value: number;
}

/** Output of applying a ReportMapping to a date range of entries; input to the XLSX builder. */
export interface MappedReport {
	reportName: string;
	periodLabel: string;
	rows: MappedReportRow[];
	generatedAt: string;
}
