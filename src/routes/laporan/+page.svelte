<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData, PageData } from './$types';

	export let data: PageData;
	export let form: ActionData;

	let mappingId = data.mappings[0]?.id ?? '';
	let start = data.defaultStart;
	let end = data.defaultEnd;

	$: canExport = mappingId !== '' && start !== '' && end !== '' && start <= end;

	$: exportHref = (() => {
		const params = new URLSearchParams({ mappingId, start, end });
		return `/laporan/export?${params.toString()}`;
	})();
</script>

<svelte:head>
	<title>Laporan — Satudata</title>
</svelte:head>

<section class="page">
	<header class="page-header">
		<h1>Laporan</h1>
		<p class="subtitle">
			Pilih format laporan dan periode untuk melihat bentuk datanya sebelum diunduh.
		</p>
	</header>

	{#if data.mappings.length === 0}
		<p class="empty">
			Belum ada format laporan yang dikonfigurasi. Tambahkan di menu Pengaturan.
		</p>
	{:else}
		<form method="POST" action="?/preview" use:enhance class="preview-form">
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
			<button type="submit">Pratinjau</button>
		</form>

		{#if form?.error}
			<p class="error">{form.error}</p>
		{/if}

		{#if form?.success && form.report}
			<section class="preview">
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
				<a href={exportHref} class="export-button">Unduh XLSX</a>
			{:else}
				<span class="export-button disabled">Unduh XLSX</span>
			{/if}
		</div>
	{/if}
</section>

<style>
	.page {
		max-width: 48rem;
		margin: 0 auto;
		padding: 1.5rem 1rem 3rem;
		font-family: 'IBM Plex Sans', sans-serif;
		color: #1f1d1a;
	}

	.page-header h1 {
		margin: 0 0 0.25rem;
		font-size: 1.5rem;
	}

	.subtitle {
		margin: 0 0 1.5rem;
		color: #5c584f;
	}

	.empty {
		color: #5c584f;
		padding: 2rem 0;
		text-align: center;
	}

	.preview-form {
		display: flex;
		align-items: flex-end;
		gap: 1rem;
		flex-wrap: wrap;
		background: #ffffff;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 1rem;
		margin-bottom: 1rem;
	}

	.preview-form label {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.85rem;
		color: #5c584f;
	}

	.preview-form select,
	.preview-form input {
		font-family: 'IBM Plex Mono', monospace;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 0.4rem 0.5rem;
		background: #f4f3ef;
		color: #1f1d1a;
	}

	.preview-form button {
		border: 1px solid #8a3b1f;
		background: #8a3b1f;
		color: #ffffff;
		border-radius: 2px;
		padding: 0.5rem 1rem;
		cursor: pointer;
		font-family: inherit;
	}

	.error {
		color: #8a3b1f;
		font-size: 0.9rem;
	}

	.preview {
		background: #ffffff;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 1rem;
		margin-bottom: 1.5rem;
	}

	.preview-header h2 {
		margin: 0 0 0.25rem;
		font-size: 1.1rem;
	}

	.period {
		margin: 0 0 0.75rem;
		font-size: 0.85rem;
		color: #5c584f;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-family: 'IBM Plex Mono', monospace;
		font-size: 0.9rem;
	}

	th,
	td {
		text-align: left;
		padding: 0.4rem 0.5rem;
		border-bottom: 1px solid #c7c2b8;
	}

	th {
		font-family: 'IBM Plex Sans', sans-serif;
		color: #5c584f;
		font-weight: 600;
	}

	.value {
		text-align: right;
	}

	.export-row {
		display: flex;
		justify-content: flex-end;
	}

	.export-button {
		display: inline-block;
		border: 1px solid #8a3b1f;
		background: #8a3b1f;
		color: #ffffff;
		border-radius: 2px;
		padding: 0.5rem 1.25rem;
		text-decoration: none;
		font-family: inherit;
	}

	.export-button.disabled {
		background: #f4f3ef;
		color: #5c584f;
		border-color: #c7c2b8;
		cursor: not-allowed;
	}
</style>
