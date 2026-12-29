import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { getEnv } from './env';
import { seedDemoData } from '../demo-data';

let instance: Database.Database | null = null;

function migrate(db: Database.Database): void {
	// WAL lets the entry form (writes) and report preview (reads) run from
	// separate requests without blocking each other on a single shared-use PC.
	db.pragma('journal_mode = WAL');
	db.pragma('foreign_keys = ON');

	db.exec(`
		CREATE TABLE IF NOT EXISTS staff (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			username TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
			created_at TEXT NOT NULL
		);

		CREATE TABLE IF NOT EXISTS programs (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			code TEXT NOT NULL UNIQUE,
			fields_json TEXT NOT NULL,
			active INTEGER NOT NULL DEFAULT 1
		);

		CREATE TABLE IF NOT EXISTS entries (
			id TEXT PRIMARY KEY,
			program_id TEXT NOT NULL REFERENCES programs(id),
			date TEXT NOT NULL,
			counts_json TEXT NOT NULL,
			staff_id TEXT NOT NULL REFERENCES staff(id),
			verified INTEGER NOT NULL DEFAULT 0,
			notes TEXT,
			created_at TEXT NOT NULL,
			updated_at TEXT NOT NULL,
			-- One register line per program per day: re-saving the form for the
			-- same day corrects the existing line instead of creating a duplicate.
			UNIQUE(program_id, date)
		);

		CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date);
		CREATE INDEX IF NOT EXISTS idx_entries_program ON entries(program_id);

		CREATE TABLE IF NOT EXISTS report_mappings (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			description TEXT,
			period TEXT NOT NULL CHECK (period IN ('daily', 'monthly')),
			fields_json TEXT NOT NULL
		);

		CREATE TABLE IF NOT EXISTS sessions (
			id TEXT PRIMARY KEY,
			staff_id TEXT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
			expires_at TEXT NOT NULL
		);
		CREATE INDEX IF NOT EXISTS idx_sessions_staff_id ON sessions(staff_id);
	`);
}

export function getDb(): Database.Database {
	if (instance) return instance;
	const env = getEnv();

	if (env.DATABASE_PATH !== ':memory:') {
		mkdirSync(dirname(env.DATABASE_PATH), { recursive: true });
	}

	instance = new Database(env.DATABASE_PATH);
	migrate(instance);

	// Sample staff and entries for trying the app, only when asked for: the
	// sample accounts have known passwords, so a real install never gets them
	// and starts with the usual first-admin setup instead.
	const { count } = instance.prepare('SELECT COUNT(*) AS count FROM staff').get() as { count: number };
	if (count === 0 && process.env.DEMO_DATA === 'on') {
		try {
			seedDemoData();
		} catch (err) {
			console.error('Failed to seed demo data', err);
		}
	}

	return instance;
}

export function closeDb(): void {
	if (instance) {
		instance.close();
		instance = null;
	}
}
