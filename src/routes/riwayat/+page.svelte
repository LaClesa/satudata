<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData, PageData } from './$types';
	import type { Program } from '$lib/types';

	export let data: PageData;
	export let form: ActionData;

	// The action returns a union; read it as the one shape the template needs.
	$: failure = form && 'error' in form ? (form as { error?: string; id?: string }) : null;

	let editingId: string | null = null;

	function toggleEdit(id: string) {
		editingId = editingId === id ? null : id;
	}

	function formatDate(dateStr: string): string {
		const date = new Date(`${dateStr}T00:00:00`);
		return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
	}

	function formatDateTime(iso: string): string {
		return new Date(iso).toLocaleString('id-ID', {
			day: 'numeric',
			month: 'short',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function countSummary(counts: Record<string, number>, program: Program | undefined): string {
		if (!program) return 'Program tidak ditemukan';
		return program.fields.map((field) => `${field.label}: ${counts[field.key] ?? 0}`).join('  \u00b7  ');
	}
</script>

<svelte:head>
	<title>Riwayat Entri — Satudata</title>
</svelte:head>

<section class="page">
	<header class="page-header">
		<h1>Riwayat Entri</h1>
		<p class="subtitle">Tinjau, verifikasi, dan koreksi entri harian yang sudah dicatat.</p>
	</header>

	<form method="GET" class="filter-form">
		<label>
			<span>Dari tanggal</span>
			<input type="date" name="start" value={data.start} />
		</label>
		<label>
			<span>Sampai tanggal</span>
			<input type="date" name="end" value={data.end} />
		</label>
		<button type="submit">Tampilkan</button>
	</form>

	{#if data.entries.length === 0}
		<p class="empty">Tidak ada entri pada rentang tanggal ini.</p>
	{:else}
		<ul class="entry-list">
			{#each data.entries as entry (entry.id)}
				{@const program = entry.program}
				<li class="entry-card">
					<div class="entry-top">
						<div class="entry-meta">
							<span class="entry-date">{formatDate(entry.date)}</span>
							<span class="entry-program">{program?.name ?? entry.programId}</span>
						</div>
						<span class="badge" class:verified={entry.verified}>
							{entry.verified ? 'Terverifikasi' : 'Belum diverifikasi'}
						</span>
					</div>

					<p class="entry-summary">{countSummary(entry.counts, program)}</p>

					<p class="entry-provenance">
						Dicatat oleh {entry.enteredBy} \u00b7 {formatDateTime(entry.createdAt)}
						{#if entry.verified && entry.verifiedBy}
							\u00b7 Diverifikasi oleh {entry.verifiedBy}
						{/if}
					</p>

					{#if entry.note ?? entry.notes}
						<p class="correction-note">Alasan koreksi terakhir: {entry.note ?? entry.notes}</p>
					{/if}

					<div class="entry-actions">
						<button type="button" class="link-button" on:click={() => toggleEdit(entry.id)}>
							{editingId === entry.id ? 'Batal' : 'Ubah'}
						</button>
						{#if !entry.verified}
							<form method="POST" action="?/verify" use:enhance>
								<input type="hidden" name="id" value={entry.id} />
								<button type="submit" class="verify-button">Verifikasi</button>
							</form>
						{/if}
					</div>

					{#if failure?.error && failure.id === entry.id}
						<p class="error">{failure.error}</p>
					{/if}

					{#if editingId === entry.id && program}
						<form method="POST" action="?/correct" use:enhance class="edit-form">
							<input type="hidden" name="id" value={entry.id} />
							<input type="hidden" name="programId" value={entry.programId} />
							<input type="hidden" name="date" value={entry.date} />
							<div class="field-grid">
								{#each program.fields as field (field.key)}
									<label>
										<span>{field.label}</span>
										<input
											type="number"
											min="0"
											step="1"
											name={field.key}
											value={entry.counts[field.key] ?? 0}
										/>
									</label>
								{/each}
							</div>
							<label class="reason-field">
								<span>Alasan koreksi</span>
								<textarea
									name="reason"
									rows="2"
									required
									placeholder="Contoh: salah hitung, data susulan"
								></textarea>
							</label>
							<button type="submit">Simpan koreksi</button>
						</form>
					{/if}
				</li>
			{/each}
		</ul>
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

	.filter-form {
		display: flex;
		align-items: flex-end;
		gap: 1rem;
		flex-wrap: wrap;
		background: #ffffff;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 1rem;
		margin-bottom: 1.5rem;
	}

	.filter-form label {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.85rem;
		color: #5c584f;
	}

	.filter-form input {
		font-family: 'IBM Plex Mono', monospace;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 0.4rem 0.5rem;
		background: #f4f3ef;
		color: #1f1d1a;
	}

	.filter-form button {
		border: 1px solid #8a3b1f;
		background: #8a3b1f;
		color: #ffffff;
		border-radius: 2px;
		padding: 0.5rem 1rem;
		cursor: pointer;
		font-family: inherit;
	}

	.empty {
		color: #5c584f;
		padding: 2rem 0;
		text-align: center;
	}

	.entry-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.entry-card {
		background: #ffffff;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 1rem;
	}

	.entry-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
	}

	.entry-meta {
		display: flex;
		flex-direction: column;
	}

	.entry-date {
		font-weight: 600;
	}

	.entry-program {
		font-size: 0.85rem;
		color: #5c584f;
	}

	.badge {
		font-size: 0.75rem;
		border: 1px solid #c7c2b8;
		color: #5c584f;
		border-radius: 2px;
		padding: 0.2rem 0.5rem;
		white-space: nowrap;
	}

	.badge.verified {
		border-color: #8a3b1f;
		color: #8a3b1f;
	}

	.entry-summary {
		font-family: 'IBM Plex Mono', monospace;
		font-size: 0.9rem;
		margin: 0.75rem 0 0.25rem;
	}

	.entry-provenance {
		font-size: 0.8rem;
		color: #5c584f;
		margin: 0;
	}

	.correction-note {
		font-size: 0.8rem;
		color: #8a3b1f;
		margin: 0.5rem 0 0;
	}

	.entry-actions {
		display: flex;
		gap: 0.75rem;
		align-items: center;
		margin-top: 0.75rem;
	}

	.link-button {
		background: none;
		border: none;
		color: #8a3b1f;
		cursor: pointer;
		font-family: inherit;
		padding: 0;
		text-decoration: underline;
	}

	.verify-button {
		border: 1px solid #8a3b1f;
		background: #ffffff;
		color: #8a3b1f;
		border-radius: 2px;
		padding: 0.35rem 0.75rem;
		cursor: pointer;
		font-family: inherit;
	}

	.edit-form {
		margin-top: 1rem;
		border-top: 1px solid #c7c2b8;
		padding-top: 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.field-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		gap: 0.75rem;
	}

	.field-grid label,
	.reason-field {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.85rem;
		color: #5c584f;
	}

	.field-grid input,
	.reason-field textarea {
		font-family: 'IBM Plex Mono', monospace;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 0.4rem 0.5rem;
		background: #f4f3ef;
		color: #1f1d1a;
	}

	.reason-field textarea {
		font-family: 'IBM Plex Sans', sans-serif;
		resize: vertical;
	}

	.edit-form button[type='submit'] {
		align-self: flex-start;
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
		font-size: 0.85rem;
		margin: 0.5rem 0 0;
	}
</style>
