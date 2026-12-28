<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	interface EntriFormResult {
		programId: string;
		error?: string;
		success?: boolean;
	}

	export let data: PageData;
	export let form: EntriFormResult | undefined;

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
	<header>
		<h1>Register Entri Harian</h1>
		<p class="date">{formatDate(data.date)}</p>
	</header>

	<div class="register">
		{#each data.entries as item (item.program.id)}
			<section class="program-card">
				<h2>{item.program.name}</h2>

				{#if form && form.programId === item.program.id}
					{#if form.error}
						<p class="error" role="alert">{form.error}</p>
					{:else if form.success}
						<p class="success" role="status">Tersimpan.</p>
					{/if}
				{/if}

				<form method="POST" use:enhance>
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

					<button type="submit">Simpan {item.program.name}</button>
				</form>
			</section>
		{/each}
	</div>
</div>

<style>
	.entri {
		max-width: 720px;
		margin: 0 auto;
		padding: 1.5rem;
		font-family: 'IBM Plex Sans', sans-serif;
		color: #1f1d1a;
	}

	header h1 {
		margin: 0;
		font-size: 1.4rem;
	}

	.date {
		margin: 0.25rem 0 1.5rem;
		color: #5c584f;
		font-family: 'IBM Plex Mono', monospace;
		font-size: 0.9rem;
		text-transform: capitalize;
	}

	.register {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.program-card {
		background: #ffffff;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 1rem 1.25rem;
	}

	.program-card h2 {
		margin: 0 0 0.75rem;
		font-size: 1.05rem;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		margin-bottom: 0.75rem;
	}

	th,
	td {
		text-align: left;
		padding: 0.4rem 0.5rem;
		border-bottom: 1px solid #c7c2b8;
		font-size: 0.9rem;
	}

	th {
		color: #5c584f;
		font-weight: 500;
	}

	td input {
		width: 6rem;
		font-family: 'IBM Plex Mono', monospace;
		padding: 0.3rem 0.4rem;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		background: #ffffff;
		color: #1f1d1a;
	}

	td input:focus {
		outline: 2px solid #8a3b1f;
		outline-offset: 1px;
	}

	button {
		padding: 0.45rem 0.9rem;
		background: #8a3b1f;
		color: #ffffff;
		border: none;
		border-radius: 2px;
		font-size: 0.9rem;
		cursor: pointer;
	}

	button:hover {
		opacity: 0.9;
	}

	.error {
		color: #8a3b1f;
		border: 1px solid #8a3b1f;
		padding: 0.4rem 0.6rem;
		border-radius: 2px;
		font-size: 0.85rem;
		margin: 0 0 0.75rem;
	}

	.success {
		color: #1f1d1a;
		background: #f4f3ef;
		border: 1px solid #c7c2b8;
		padding: 0.4rem 0.6rem;
		border-radius: 2px;
		font-size: 0.85rem;
		margin: 0 0 0.75rem;
	}
</style>
