import { z } from 'zod';

const schema = z.object({
	DATABASE_PATH: z.string().min(1).default('data/satudata.db'),
	// Used to sign session cookies; short secrets make session tokens guessable.
	SESSION_SECRET: z.string().min(32, 'SESSION_SECRET must be at least 32 characters'),
	NODE_ENV: z.enum(['development', 'production', 'test']).default('development')
});

export type Env = z.infer<typeof schema>;

function loadEnv(): Env {
	const parsed = schema.safeParse({
		DATABASE_PATH: process.env.DATABASE_PATH,
		SESSION_SECRET: process.env.SESSION_SECRET,
		NODE_ENV: process.env.NODE_ENV
	});

	if (!parsed.success) {
		const issues = parsed.error.issues
			.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
			.join('; ');
		throw new Error(`Invalid environment configuration: ${issues}`);
	}

	return parsed.data;
}

let cached: Env | null = null;

/**
 * Read on first use, not at import: `vite build` imports server modules to
 * analyse routes, and building must not need the runtime secrets.
 */
export function getEnv(): Env {
	cached ??= loadEnv();
	return cached;
}
