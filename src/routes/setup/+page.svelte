<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { ActionData } from './$types';
	import AlertCircle from 'lucide-svelte/icons/circle-alert';
	import ClipboardList from 'lucide-svelte/icons/clipboard-list';

	let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
	<title>Penyiapan awal — Satudata</title>
</svelte:head>

<div class="setup-page">
	<div class="setup-container">
		<form class="setup-card" method="POST" {@attach fromAction(enhance)}>
			<div class="brand-row">
				<ClipboardList size={28} />
				<h1>Satudata</h1>
			</div>
			<p class="subtitle">Belum ada akun. Buat akun admin pertama untuk puskesmas ini.</p>

			{#if form?.error}
				<p class="error" role="alert"><AlertCircle size={14} /> {form.error}</p>
			{/if}

			<div class="form-fields">
				<label class="field" for="name">
					<span>Nama lengkap</span>
					<input id="name" name="name" type="text" autocomplete="name" value={form?.name ?? ''} required />
				</label>

				<label class="field" for="username">
					<span>Nama pengguna</span>
					<input id="username" name="username" type="text" autocomplete="username" value={form?.username ?? ''} required />
				</label>

				<label class="field" for="password">
					<span>Kata sandi</span>
					<input id="password" name="password" type="password" autocomplete="new-password" minlength="8" required />
				</label>

				<label class="field" for="confirm">
					<span>Ulangi kata sandi</span>
					<input id="confirm" name="confirm" type="password" autocomplete="new-password" minlength="8" required />
				</label>
			</div>

			<button type="submit" class="btn-primary">Buat akun admin</button>
		</form>
	</div>
</div>

<style>
	.setup-page {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--background);
		padding: var(--space-3);
	}

	.setup-container {
		width: 100%;
		max-width: 720px;
		margin: 0 auto;
	}

	.setup-card {
		width: 100%;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--elevation);
		padding: var(--space-4);
		display: flex;
		flex-direction: column;
	}

	.brand-row {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		color: var(--accent);
	}

	h1 {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: var(--text-xl);
		color: var(--accent);
	}

	.subtitle {
		margin: var(--space-2) 0 var(--space-3);
		font-size: var(--text-sm);
		color: var(--muted);
	}

	.form-fields {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	.field span {
		font-size: var(--text-xs);
		color: var(--muted);
	}

	.field input {
		font-family: var(--font-body);
		font-size: var(--text-sm);
		padding: var(--space-1) var(--space-2);
		min-height: 44px;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--background);
		color: var(--text);
	}

	.field input:hover {
		border-color: var(--accent);
	}

	.field input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
		border-color: var(--accent);
	}

	.btn-primary {
		margin-top: var(--space-3);
		padding: var(--space-2);
		min-height: 44px;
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

	.btn-primary:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.error {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		background: var(--danger-tint);
		color: var(--danger);
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius);
		font-size: var(--text-xs);
		margin: 0 0 var(--space-2);
	}
</style>
