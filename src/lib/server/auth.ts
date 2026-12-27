import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { getDb } from './db';
import type { Role, Staff } from '../types';

const SESSION_COOKIE_NAME = 'satudata_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14;
const SCRYPT_KEY_LENGTH = 64;

// Ensures the sessions table exists without depending on db.ts's migration
// already covering it, so auth.ts stays correct even if migrate() changes.
getDb().exec(`
	CREATE TABLE IF NOT EXISTS sessions (
		id TEXT PRIMARY KEY,
		staff_id TEXT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
		expires_at TEXT NOT NULL
	);
	CREATE INDEX IF NOT EXISTS idx_sessions_staff_id ON sessions(staff_id);
`);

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

export function hashPassword(password: string): string {
	const salt = randomBytes(16).toString('hex');
	const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString('hex');
	return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
	const [salt, key] = stored.split(':');
	if (!salt || !key) return false;

	const keyBuffer = Buffer.from(key, 'hex');
	const derivedBuffer = scryptSync(password, salt, SCRYPT_KEY_LENGTH);
	// timingSafeEqual throws if lengths differ, which would happen for a
	// corrupted or foreign hash format
	if (derivedBuffer.length !== keyBuffer.length) return false;

	return timingSafeEqual(derivedBuffer, keyBuffer);
}

export function findStaffByUsername(username: string): Staff | undefined {
	const db = getDb();
	const row = db.prepare('SELECT * FROM staff WHERE username = ?').get(username) as StaffRow | undefined;
	return row ? rowToStaff(row) : undefined;
}

export function authenticate(username: string, password: string): Staff | null {
	const staff = findStaffByUsername(username);
	if (!staff) return null;
	if (!verifyPassword(password, staff.passwordHash)) return null;
	return staff;
}

export interface SessionHandle {
	id: string;
	expiresAt: Date;
}

export function createSession(staffId: string): SessionHandle {
	const db = getDb();
	const id = randomBytes(32).toString('hex');
	const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
	db.prepare('INSERT INTO sessions (id, staff_id, expires_at) VALUES (?, ?, ?)').run(
		id,
		staffId,
		expiresAt.toISOString()
	);
	return { id, expiresAt };
}

export function destroySession(sessionId: string): void {
	const db = getDb();
	db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
}

export function getStaffForSession(sessionId: string): Staff | null {
	const db = getDb();
	const row = db
		.prepare(
			`SELECT staff.* FROM sessions
			JOIN staff ON staff.id = sessions.staff_id
			WHERE sessions.id = ? AND sessions.expires_at > ?`
		)
		.get(sessionId, new Date().toISOString()) as StaffRow | undefined;
	return row ? rowToStaff(row) : null;
}

export function setSessionCookie(cookies: Cookies, session: SessionHandle): void {
	cookies.set(SESSION_COOKIE_NAME, session.id, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		// secure cookies require HTTPS, which local dev over plain http doesn't have
		secure: !dev,
		expires: session.expiresAt
	});
}

export function clearSessionCookie(cookies: Cookies): void {
	cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
}

export function readSessionCookie(cookies: Cookies): string | undefined {
	return cookies.get(SESSION_COOKIE_NAME);
}

export function login(username: string, password: string, cookies: Cookies): Staff | null {
	const staff = authenticate(username, password);
	if (!staff) return null;
	const session = createSession(staff.id);
	setSessionCookie(cookies, session);
	return staff;
}

export function logout(cookies: Cookies): void {
	const sessionId = readSessionCookie(cookies);
	if (sessionId) {
		destroySession(sessionId);
	}
	clearSessionCookie(cookies);
}

export function getAuthenticatedStaff(cookies: Cookies): Staff | null {
	const sessionId = readSessionCookie(cookies);
	if (!sessionId) return null;
	return getStaffForSession(sessionId);
}
