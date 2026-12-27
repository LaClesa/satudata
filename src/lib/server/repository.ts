import { randomUUID } from 'node:crypto';
import { getDb } from './db';
import type {
	Entry,
	EntryCounts,
	Program,
	ProgramField,
	ReportMapping,
	ReportMappingField,
	Role,
	Staff
} from '../types';

function isUniqueConstraintError(err: unknown): boolean {
	if (!(err instanceof Error)) return false;
	const code = (err as { code?: string }).code;
	return code === 'SQLITE_CONSTRAINT_UNIQUE' || err.message.includes('UNIQUE constraint failed');
}

// --- Programs ---

interface ProgramRow {
	id: string;
	name: string;
	code: string;
	fields_json: string;
	active: number;
}

function rowToProgram(row: ProgramRow): Program {
	return {
		id: row.id,
		name: row.name,
		code: row.code,
		fields: JSON.parse(row.fields_json) as ProgramField[],
		active: row.active === 1
	};
}

export interface NewProgramInput {
	name: string;
	code: string;
	fields: ProgramField[];
	active?: boolean;
}

export function listPrograms(activeOnly = false): Program[] {
	const db = getDb();
	const rows = activeOnly
		? (db.prepare('SELECT * FROM programs WHERE active = 1 ORDER BY name').all() as ProgramRow[])
		: (db.prepare('SELECT * FROM programs ORDER BY name').all() as ProgramRow[]);
	return rows.map(rowToProgram);
}

export function getProgram(id: string): Program | undefined {
	const db = getDb();
	const row = db.prepare('SELECT * FROM programs WHERE id = ?').get(id) as ProgramRow | undefined;
	return row ? rowToProgram(row) : undefined;
}

export function getProgramByCode(code: string): Program | undefined {
	const db = getDb();
	const row = db.prepare('SELECT * FROM programs WHERE code = ?').get(code) as ProgramRow | undefined;
	return row ? rowToProgram(row) : undefined;
}

export function createProgram(input: NewProgramInput): Program {
	const db = getDb();
	const id = randomUUID();
	try {
		db.prepare(
			'INSERT INTO programs (id, name, code, fields_json, active) VALUES (?, ?, ?, ?, ?)'
		).run(id, input.name, input.code, JSON.stringify(input.fields), input.active === false ? 0 : 1);
	} catch (err) {
		if (isUniqueConstraintError(err)) {
			throw new Error(`program code "${input.code}" already exists`);
		}
		throw err;
	}
	return getProgram(id) as Program;
}

export function updateProgram(id: string, patch: Partial<NewProgramInput>): Program {
	const current = getProgram(id);
	if (!current) {
		throw new Error(`program "${id}" not found`);
	}
	const next: Program = {
		...current,
		name: patch.name ?? current.name,
		code: patch.code ?? current.code,
		fields: patch.fields ?? current.fields,
		active: patch.active ?? current.active
	};
	const db = getDb();
	try {
		db.prepare('UPDATE programs SET name = ?, code = ?, fields_json = ?, active = ? WHERE id = ?').run(
			next.name,
			next.code,
			JSON.stringify(next.fields),
			next.active ? 1 : 0,
			id
		);
	} catch (err) {
		if (isUniqueConstraintError(err)) {
			throw new Error(`program code "${next.code}" already exists`);
		}
		throw err;
	}
	return getProgram(id) as Program;
}

// --- Staff ---

interface StaffRow {
	id: string;
	name: string;
	username: string;
	password_hash: string;
	role: Role;
	created_at: string;
}

function rowToStaff(row: StaffRow): Staff {
	return {
		id: row.id,
		name: row.name,
		username: row.username,
		passwordHash: row.password_hash,
		role: row.role,
		createdAt: row.created_at
	};
}

export interface NewStaffInput {
	name: string;
	username: string;
	passwordHash: string;
	role: Role;
}

export function listStaff(): Staff[] {
	const db = getDb();
	const rows = db.prepare('SELECT * FROM staff ORDER BY name').all() as StaffRow[];
	return rows.map(rowToStaff);
}

export function getStaffById(id: string): Staff | undefined {
	const db = getDb();
	const row = db.prepare('SELECT * FROM staff WHERE id = ?').get(id) as StaffRow | undefined;
	return row ? rowToStaff(row) : undefined;
}

export function getStaffByUsername(username: string): Staff | undefined {
	const db = getDb();
	const row = db.prepare('SELECT * FROM staff WHERE username = ?').get(username) as StaffRow | undefined;
	return row ? rowToStaff(row) : undefined;
}

export function createStaff(input: NewStaffInput): Staff {
	const db = getDb();
	const id = randomUUID();
	const createdAt = new Date().toISOString();
	try {
		db.prepare(
			'INSERT INTO staff (id, name, username, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
		).run(id, input.name, input.username, input.passwordHash, input.role, createdAt);
	} catch (err) {
		if (isUniqueConstraintError(err)) {
			throw new Error(`username "${input.username}" already exists`);
		}
		throw err;
	}
	return getStaffById(id) as Staff;
}

export function updateStaff(id: string, patch: { name?: string; role?: Role }): Staff {
	const current = getStaffById(id);
	if (!current) {
		throw new Error(`staff "${id}" not found`);
	}
	const db = getDb();
	db.prepare('UPDATE staff SET name = ?, role = ? WHERE id = ?').run(
		patch.name ?? current.name,
		patch.role ?? current.role,
		id
	);
	return getStaffById(id) as Staff;
}

export function updateStaffPassword(id: string, passwordHash: string): Staff {
	const db = getDb();
	const result = db.prepare('UPDATE staff SET password_hash = ? WHERE id = ?').run(passwordHash, id);
	if (result.changes === 0) {
		throw new Error(`staff "${id}" not found`);
	}
	return getStaffById(id) as Staff;
}

// --- Entries ---

interface EntryRow {
	id: string;
	program_id: string;
	date: string;
	counts_json: string;
	staff_id: string;
	verified: number;
	notes: string | null;
	created_at: string;
	updated_at: string;
}

function rowToEntry(row: EntryRow): Entry {
	return {
		id: row.id,
		programId: row.program_id,
		date: row.date,
		counts: JSON.parse(row.counts_json) as EntryCounts,
		staffId: row.staff_id,
		verified: row.verified === 1,
		notes: row.notes ?? undefined,
		createdAt: row.created_at,
		updatedAt: row.updated_at
	};
}

export interface NewEntryInput {
	programId: string;
	date: string;
	counts: EntryCounts;
	staffId: string;
	notes?: string;
}

export function getEntryById(id: string): Entry | undefined {
	const db = getDb();
	const row = db.prepare('SELECT * FROM entries WHERE id = ?').get(id) as EntryRow | undefined;
	return row ? rowToEntry(row) : undefined;
}

export function getEntryByProgramAndDate(programId: string, date: string): Entry | undefined {
	const db = getDb();
	const row = db
		.prepare('SELECT * FROM entries WHERE program_id = ? AND date = ?')
		.get(programId, date) as EntryRow | undefined;
	return row ? rowToEntry(row) : undefined;
}

export function listEntriesByDateRange(from: string, to: string, programId?: string): Entry[] {
	const db = getDb();
	const rows = programId
		? (db
				.prepare('SELECT * FROM entries WHERE date >= ? AND date <= ? AND program_id = ? ORDER BY date')
				.all(from, to, programId) as EntryRow[])
		: (db
				.prepare('SELECT * FROM entries WHERE date >= ? AND date <= ? ORDER BY date')
				.all(from, to) as EntryRow[]);
	return rows.map(rowToEntry);
}

// Upsert because the daily register has exactly one line per program per
// day: saving again for an already-entered date is a correction, not a new row.
export function upsertEntry(input: NewEntryInput): Entry {
	const db = getDb();
	const now = new Date().toISOString();
	const existing = getEntryByProgramAndDate(input.programId, input.date);

	if (existing) {
		db.prepare(
			'UPDATE entries SET counts_json = ?, staff_id = ?, notes = ?, verified = 0, updated_at = ? WHERE id = ?'
		).run(JSON.stringify(input.counts), input.staffId, input.notes ?? null, now, existing.id);
		return getEntryById(existing.id) as Entry;
	}

	const id = randomUUID();
	db.prepare(
		`INSERT INTO entries (id, program_id, date, counts_json, staff_id, verified, notes, created_at, updated_at)
		 VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)`
	).run(id, input.programId, input.date, JSON.stringify(input.counts), input.staffId, input.notes ?? null, now, now);
	return getEntryById(id) as Entry;
}

export function correctEntry(
	id: string,
	patch: { counts: EntryCounts; staffId: string; notes?: string }
): Entry {
	const db = getDb();
	const now = new Date().toISOString();
	// A correction always drops verification: a verified figure that someone
	// then edits must be re-checked, otherwise a bad late fix could ship silently.
	const result = db
		.prepare('UPDATE entries SET counts_json = ?, staff_id = ?, notes = ?, verified = 0, updated_at = ? WHERE id = ?')
		.run(JSON.stringify(patch.counts), patch.staffId, patch.notes ?? null, now, id);
	if (result.changes === 0) {
		throw new Error(`entry "${id}" not found`);
	}
	return getEntryById(id) as Entry;
}

export function setEntryVerified(id: string, verified: boolean): Entry {
	const db = getDb();
	const now = new Date().toISOString();
	const result = db
		.prepare('UPDATE entries SET verified = ?, updated_at = ? WHERE id = ?')
		.run(verified ? 1 : 0, now, id);
	if (result.changes === 0) {
		throw new Error(`entry "${id}" not found`);
	}
	return getEntryById(id) as Entry;
}

// --- Report mappings ---

interface ReportMappingRow {
	id: string;
	name: string;
	description: string | null;
	period: 'daily' | 'monthly';
	fields_json: string;
}

function rowToReportMapping(row: ReportMappingRow): ReportMapping {
	return {
		id: row.id,
		name: row.name,
		description: row.description ?? undefined,
		period: row.period,
		fields: JSON.parse(row.fields_json) as ReportMappingField[]
	};
}

export interface NewReportMappingInput {
	name: string;
	description?: string;
	period: 'daily' | 'monthly';
	fields: ReportMappingField[];
}

export function listReportMappings(): ReportMapping[] {
	const db = getDb();
	const rows = db.prepare('SELECT * FROM report_mappings ORDER BY name').all() as ReportMappingRow[];
	return rows.map(rowToReportMapping);
}

export function getReportMapping(id: string): ReportMapping | undefined {
	const db = getDb();
	const row = db.prepare('SELECT * FROM report_mappings WHERE id = ?').get(id) as
		| ReportMappingRow
		| undefined;
	return row ? rowToReportMapping(row) : undefined;
}

export function createReportMapping(input: NewReportMappingInput): ReportMapping {
	const db = getDb();
	const id = randomUUID();
	db.prepare(
		'INSERT INTO report_mappings (id, name, description, period, fields_json) VALUES (?, ?, ?, ?, ?)'
	).run(id, input.name, input.description ?? null, input.period, JSON.stringify(input.fields));
	return getReportMapping(id) as ReportMapping;
}

export function updateReportMapping(id: string, patch: Partial<NewReportMappingInput>): ReportMapping {
	const current = getReportMapping(id);
	if (!current) {
		throw new Error(`report mapping "${id}" not found`);
	}
	const next: ReportMapping = {
		...current,
		name: patch.name ?? current.name,
		description: patch.description ?? current.description,
		period: patch.period ?? current.period,
		fields: patch.fields ?? current.fields
	};
	const db = getDb();
	db.prepare('UPDATE report_mappings SET name = ?, description = ?, period = ?, fields_json = ? WHERE id = ?').run(
		next.name,
		next.description ?? null,
		next.period,
		JSON.stringify(next.fields),
		id
	);
	return getReportMapping(id) as ReportMapping;
}

export function deleteReportMapping(id: string): void {
	const db = getDb();
	const result = db.prepare('DELETE FROM report_mappings WHERE id = ?').run(id);
	if (result.changes === 0) {
		throw new Error(`report mapping "${id}" not found`);
	}
}
