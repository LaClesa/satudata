<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { ActionData, PageData } from './$types';
	import FileBarChart2 from 'lucide-svelte/icons/file-bar-chart-2';
	import Search from 'lucide-svelte/icons/search';
	import Download from 'lucide-svelte/icons/download';
	import AlertCircle from 'lucide-svelte/icons/circle-alert';
	import Inbox from 'lucide-svelte/icons/inbox';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let mappingId = $state(data.mappings[0]?.id ?? '');
	let start = $state(data.defaultStart);
	let end = $state(data.defaultEnd);

	let canExport = $derived(mappingId !== '' && start !== '' && end !== '' && start <= end);

	let exportHref = $derived.by(() => {
		const params = new URLSearchParams({ mappingId, start, end });
		return `/laporan/export?${params.toString()}`;
	});
</script>

<svelte:head>
	<title>Laporan — Satudata</title>
</svelte:head>

<section class="page">
	<header class="page-header">
		<h1><FileBarChart2 size={22} />Laporan</h1>
		<p class="subtitle">
			Pilih format laporan dan periode untuk melihat bentuk datanya sebelum diunduh.
		</p>
	</header>

	{#if data.mappings.length === 0}
		<div class="empty-state">
			<Inbox size={28} />
			<p>Belum ada format laporan yang dikonfigurasi. Tambahkan di menu Pengaturan.</p>
		</div>
	{:else}
		<div class="panel">
			<form method="POST" action="?/preview" {@attach fromAction(enhance)} class="preview-form">
				<label>
					<span>Format laporan</span>
					<select name="mappingId" bind:value={mappingId}>
						{#each data.mappings as mapping (mapping.id)}
							<option value={mapping.id}>{mapping.reportName}</option>
						{/each}
					</select>
				</label>
				<label>
					<span>Dari tanggal</span>
					<input type="date" name="start" bind:value={start} />
				</label>
				<label>
					<span>Sampai tanggal</span>
					<input type="date" name="end" bind:value={end} />
				</label>
				<button type="submit" class="btn-outline">
					<Search size={16} />
					Pratinjau
				</button>
			</form>
		</div>

		{#if form?.error}
			<p class="status-pill status-danger" role="alert">
				<AlertCircle size={14} />
				{form.error}
			</p>
		{/if}

		{#if form?.success && form.report}
			<section class="panel preview">
				<div class="preview-header">
					<h2>{form.report.mappingName}</h2>
					<p class="period">Periode {form.report.periodFrom} s/d {form.report.periodTo}</p>
				</div>
				<table>
					<thead>
						<tr>
							<th>Indikator</th>
							<th>Nilai</th>
						</tr>
					</thead>
					<tbody>
						{#each form.report.rows as row}
							<tr>
								<td>{row.label}</td>
								<td class="value">{row.value}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</section>
		{/if}

		<div class="export-row">
			{#if canExport}
				<a href={exportHref} class="btn-primary">
					<Download size={16} />
					Unduh XLSX
				</a>
			{:else}
				<span class="btn-primary disabled">
					<Download size={16} />
					Unduh XLSX
				</span>
			{/if}
		</div>
	{/if}
</section>

<style>
	.page {
		max-width: 720px;
		margin: 0 auto;
		padding: var(--space-4) var(--space-3) var(--space-5);
		font-family: var(--font-body);
		color: var(--text);
	}

	.page-header {
		margin-bottom: var(--space-4);
	}

	.page-header h1 {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		margin: 0 0 var(--space-1);
		font-family: var(--font-display);
		font-size: var(--text-lg);
		font-weight: 600;
		color: var(--accent);
	}

	.subtitle {
		margin: 0;
		color: var(--muted);
		font-size: var(--text-sm);
		max-width: 42rem;
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-5) var(--space-3);
		color: var(--muted);
		text-align: center;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}

	.empty-state p {
		margin: 0;
		font-size: var(--text-sm);
		max-width: 32rem;
	}

	.panel {
		background: var(--surface);
		box-shadow: var(--elevation);
		border-radius: var(--radius);
		padding: var(--space-3);
		margin-bottom: var(--space-3);
	}

	.preview-form {
		display: flex;
		align-items: flex-end;
		gap: var(--space-2);
		flex-wrap: wrap;
	}

	.preview-form label {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		font-size: var(--text-xs);
		color: var(--muted);
	}

	.preview-form select,
	.preview-form input {
		font-family: var(--font-body);
		font-size: var(--text-sm);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 0 var(--space-2);
		min-height: 44px;
		background: var(--background);
		color: var(--text);
	}

	.preview-form select:hover,
	.preview-form input:hover {
		border-color: var(--accent);
	}

	.preview-form select:focus-visible,
	.preview-form input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.btn-outline {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-1);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
		padding: 0 var(--space-2);
		min-height: 44px;
		font-size: var(--text-sm);
		font-family: var(--font-body);
		cursor: pointer;
	}

	.btn-outline:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	.btn-outline:active {
		background: var(--background);
	}

	.btn-outline:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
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

	.preview-header h2 {
		margin: 0 0 var(--space-1);
		font-family: var(--font-display);
		font-size: var(--text-md);
		font-weight: 600;
		color: var(--text);
	}

	.period {
		margin: 0 0 var(--space-2);
		font-size: var(--text-xs);
		color: var(--muted);
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		text-align: left;
		padding: var(--space-1) var(--space-2);
		border-bottom: 1px solid var(--border);
		font-size: var(--text-sm);
	}

	th {
		font-family: var(--font-body);
		color: var(--muted);
		font-weight: 600;
	}

	td {
		font-family: var(--font-mono);
		color: var(--text);
	}

	.value {
		text-align: right;
		font-weight: 500;
	}

	.export-row {
		display: flex;
		justify-content: flex-end;
		margin-top: var(--space-3);
	}

	.btn-primary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-1);
		border: 1px solid var(--accent);
		border-radius: var(--radius);
		background: var(--accent);
		color: var(--on-accent);
		padding: 0 var(--space-3);
		min-height: 44px;
		font-size: var(--text-sm);
		font-family: var(--font-body);
		font-weight: 500;
		text-decoration: none;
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

	.btn-primary.disabled {
		background: var(--background);
		color: var(--muted);
		border-color: var(--border);
		cursor: not-allowed;
	}
</style>
