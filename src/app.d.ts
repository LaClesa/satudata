import type { Staff } from '$lib/types';

declare global {
	namespace App {
		interface Locals {
			staff: Staff | null;
		}
	}
}

export {};
