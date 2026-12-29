<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { ActionData } from './$types';
	import LogIn from 'lucide-svelte/icons/log-in';
	import User from 'lucide-svelte/icons/user';
	import Lock from 'lucide-svelte/icons/lock';
	import AlertCircle from 'lucide-svelte/icons/circle-alert';

	let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
	<title>Masuk — Satudata</title>
</svelte:head>

<div class="login-wrap">
	<div class="login-card">
		<span class="brand">Satudata</span>
		<h1>Masuk</h1>
		<p class="subtitle">Masuk untuk mencatat data harian puskesmas.</p>

		{#if form?.error}
			<p class="status-pill status-danger" role="alert">
				<AlertCircle size={14} />
				{form.error}
			</p>
		{/if}

		<form method="POST" action="?/login" {@attach fromAction(enhance)}>
			<label for="username">
				<User size={14} />
				Nama pengguna
			</label>
			<input
				id="username"
				name="username"
				type="text"
				autocomplete="username"
				value={form?.username ?? ''}
				required
			/>

			<label for="password">
				<Lock size={14} />
				Kata sandi
			</label>
			<input
				id="password"
				name="password"
				type="password"
				autocomplete="current-password"
				required
			/>

			<button type="submit" class="btn-primary">
				<LogIn size={16} />
				Masuk
			</button>
		</form>
	</div>
</div>

<style>
	.login-wrap {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--background);
		font-family: var(--font-body);
		padding: var(--space-3);
	}

	.login-card {
		width: 100%;
		max-width: 360px;
		background: var(--surface);
		box-shadow: var(--elevation);
		border-radius: var(--radius);
		padding: var(--space-4) var(--space-3);
		display: flex;
		flex-direction: column;
	}

	.brand {
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: var(--text-sm);
		color: var(--accent);
		margin-bottom: var(--space-2);
	}

	h1 {
		margin: 0;
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 600;
		color: var(--text);
	}

	.subtitle {
		margin: var(--space-1) 0 var(--space-3);
		color: var(--muted);
		font-size: var(--text-sm);
	}

	.status-pill {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius);
		font-size: var(--text-sm);
		margin: 0 0 var(--space-3);
	}

	.status-danger {
		background: rgba(163, 41, 26, 0.12);
		color: var(--danger);
	}

	form {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	label {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		color: var(--text);
		font-size: var(--text-xs);
		margin-top: var(--space-2);
	}

	input {
		font-family: var(--font-body);
		font-size: var(--text-sm);
		padding: 0 var(--space-2);
		min-height: 44px;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--background);
		color: var(--text);
	}

	input:hover {
		border-color: var(--accent);
	}

	input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.btn-primary {
		margin-top: var(--space-3);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-1);
		min-height: 44px;
		padding: 0 var(--space-3);
		background: var(--accent);
		color: var(--on-accent);
		border: 1px solid var(--accent);
		border-radius: var(--radius);
		font-family: var(--font-body);
		font-size: var(--text-sm);
		font-weight: 500;
		cursor: pointer;
	}

	.btn-primary:hover {
		opacity: 0.9;
	}

	.btn-primary:active {
		opacity: 0.85;
	}

	.btn-primary:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
