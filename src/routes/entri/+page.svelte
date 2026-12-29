<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { PageData } from './$types';
	import CircleCheck from 'lucide-svelte/icons/circle-check-big';
	import AlertCircle from 'lucide-svelte/icons/circle-alert';
	import Save from 'lucide-svelte/icons/save';

	interface EntriFormResult {
		programId: string;
		error?: string;
		success?: boolean;
	}

	let { data, form }: { data: PageData; form: EntriFormResult | undefined } = $props();

	function formatDate(dateStr: string): string {
		const date = new Date(`${dateStr}T00:00:00`);
		return date.toLocaleDateString('id-ID', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Entri Harian — Satudata</title>
</svelte:head>

<div class="entri">
	<header class="page-header">
		<h1>Register Entri Harian</h1>
		<p class="date">{formatDate(data.date)}</p>
	</header>

	<div class="register">
		{#each data.entries as item (item.program.id)}
			<section class="program-card">
				<h2>{item.program.name}</h2>

				{#if form && form.programId === item.program.id}
					{#if form.error}
						<p class="status status-danger" role="alert">
							<AlertCircle size={14} />
							{form.error}
						</p>
					{:else if form.success}
						<p class="status status-success" role="status">
							<CircleCheck size={14} />
							Tersimpan
						</p>
					{/if}
				{/if}

				<form method="POST" {@attach fromAction(enhance)}>
					<input type="hidden" name="programId" value={item.program.id} />
					<input type="hidden" name="date" value={data.date} />

					<table>
						<thead>
							<tr>
								<th>Indikator</th>
								<th>Jumlah</th>
							</tr>
						</thead>
						<tbody>
							{#each item.program.fields as field (field.key)}
								<tr>
									<td>{field.label}</td>
									<td>
										<input
											type="number"
											min="0"
											step="1"
											name={`count_${field.key}`}
											value={item.entry?.counts?.[field.key] ?? 0}
										/>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>

					<button type="submit" class="btn-save">
						<Save size={14} />
						Simpan {item.program.name}
					</button>
				</form>
			</section>
		{/each}
	</div>
</div>

<style>
	.entri {
		max-width: 720px;
		margin: 0 auto;
	}

	.page-header {
		margin-bottom: var(--space-4);
	}

	.page-header h1 {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: var(--text-xl);
		color: var(--text);
	}

	.date {
		margin: var(--space-1) 0 0;
		color: var(--muted);
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		text-transform: capitalize;
	}

	.register {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.program-card {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--elevation);
		padding: var(--space-3);
	}

	.program-card h2 {
		margin: 0 0 var(--space-2);
		font-family: var(--font-display);
		font-weight: 600;
		font-size: var(--text-md);
		color: var(--text);
	}

	.status {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		border-radius: 999px;
		padding: var(--space-1) var(--space-2);
		font-size: var(--text-xs);
		margin: 0 0 var(--space-2);
	}

	.status-danger {
		background: var(--danger-tint);
		color: var(--danger);
	}

	.status-success {
		background: var(--success-tint);
		color: var(--success);
	}

	table {
		width: 100%;
		border-collapse: collapse;
		margin-bottom: var(--space-2);
	}

	th,
	td {
		text-align: left;
		padding: var(--space-1) var(--space-1);
		border-bottom: 1px solid var(--border);
		font-size: var(--text-sm);
	}

	th {
		color: var(--muted);
		font-weight: 500;
		font-size: var(--text-xs);
	}

	tr:last-child td {
		border-bottom: none;
	}

	td input {
		width: 6rem;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		padding: var(--space-1) var(--space-1);
		min-height: 44px;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
	}

	td input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.btn-save {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-1) var(--space-2);
		min-height: 44px;
		background: var(--surface);
		color: var(--accent);
		border: 1px solid var(--accent);
		border-radius: var(--radius);
		font-size: var(--text-sm);
		font-weight: 500;
		cursor: pointer;
	}

	.btn-save:hover {
		background: var(--accent);
		color: var(--on-accent);
	}

	.btn-save:active {
		opacity: 0.9;
	}

	.btn-save:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
