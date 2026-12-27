import { writable } from 'svelte/store';
import type { Program, Staff } from './types';

export const currentStaff = writable<Staff | null>(null);

export const programsCache = writable<Program[]>([]);

export function setCurrentStaff(staff: Staff | null): void {
	currentStaff.set(staff);
}

export function setProgramsCache(programs: Program[]): void {
	programsCache.set(programs);
}

export function clearSession(): void {
	currentStaff.set(null);
	programsCache.set([]);
}
