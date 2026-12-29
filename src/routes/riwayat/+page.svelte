<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { ActionData, PageData } from './$types';
	import type { Program } from '$lib/types';
	import CheckCircle2 from 'lucide-svelte/icons/circle-check-big';
	import Clock from 'lucide-svelte/icons/clock';
	import Pencil from 'lucide-svelte/icons/pencil';
	import AlertCircle from 'lucide-svelte/icons/circle-alert';
	import Inbox from 'lucide-svelte/icons/inbox';
	import Search from 'lucide-svelte/icons/search';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	// The action returns a union; read it as the one shape the template needs.
	let failure = $derived(
		form && 'error' in form ? (form as { error?: string; id?: string }) : null
	);

	let editingId: string | null = $state(null);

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

	<div class="panel filter-panel">
		<form method="GET" class="filter-form">
			<label class="field">
				<span>Dari tanggal</span>
				<input type="date" name="start" value={data.start} />
			</label>
			<label class="field">
				<span>Sampai tanggal</span>
				<input type="date" name="end" value={data.end} />
			</label>
			<button type="submit" class="btn-outline">
				<Search size={16} />
				Tampilkan
			</button>
		</form>
	</div>

	{#if data.entries.length === 0}
		<div class="empty-state">
			<Inbox size={32} />
			<p>Tidak ada entri pada rentang tanggal ini.</p>
		</div>
	{:else}
		<p class="count-label">{data.entries.length} entri ditemukan</p>
		<ul class="entry-list">
			{#each data.entries as entry (entry.id)}
				{@const program = entry.program}
				<li class="panel entry-card">
					<div class="entry-top">
						<div class="entry-meta">
							<span class="entry-date">{formatDate(entry.date)}</span>
							<span class="entry-program">{program?.name ?? entry.programId}</span>
						</div>
						{#if entry.verified}
							<span class="pill pill-success"><CheckCircle2 size={14} /> Terverifikasi</span>
						{:else}
							<span class="pill pill-warning"><Clock size={14} /> Belum diverifikasi</span>
						{/if}
					</div>

					<p class="entry-summary">{countSummary(entry.counts, program)}</p>

					<p class="entry-provenance">
						Dicatat oleh {entry.enteredBy} \u00b7 {formatDateTime(entry.createdAt)}
						{#if entry.verified && entry.verifiedBy}
							\u00b7 Diverifikasi oleh {entry.verifiedBy}
						{/if}
					</p>

					{#if entry.note ?? entry.notes}
						<p class="correction-note">
							<AlertCircle size={14} />
							Alasan koreksi terakhir: {entry.note ?? entry.notes}
						</p>
					{/if}

					<div class="entry-actions">
						<button type="button" class="btn-plain" onclick={() => toggleEdit(entry.id)}>
							<Pencil size={14} />
							{editingId === entry.id ? 'Batal' : 'Ubah'}
						</button>
						{#if !entry.verified}
							<form method="POST" action="?/verify" {@attach fromAction(enhance)}>
								<input type="hidden" name="id" value={entry.id} />
								<button type="submit" class="btn-primary-sm">
									<CheckCircle2 size={14} />
									Verifikasi
								</button>
							</form>
						{/if}
					</div>

					{#if failure?.error && failure.id === entry.id}
						<p class="error"><AlertCircle size={14} /> {failure.error}</p>
					{/if}

					{#if editingId === entry.id && program}
						<form method="POST" action="?/correct" {@attach fromAction(enhance)} class="edit-form">
							<input type="hidden" name="id" value={entry.id} />
							<input type="hidden" name="programId" value={entry.programId} />
							<input type="hidden" name="date" value={entry.date} />
							<div class="field-grid">
								{#each program.fields as field (field.key)}
									<label class="field">
										<span>{field.label}</span>
										<input
											type="number"
											min="0"
											step="1"
											name={field.key}
											value={entry.counts[field.key] ?? 0}
											class="mono-input"
										/>
									</label>
								{/each}
							</div>
							<label class="field reason-field">
								<span>Alasan koreksi</span>
								<textarea
									name="reason"
									rows="2"
									required
									placeholder="Contoh: salah hitung, data susulan"
								></textarea>
							</label>
							<button type="submit" class="btn-primary-sm">Simpan koreksi</button>
						</form>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.page {
		max-width: 720px;
		margin: 0 auto;
	}

	.page-header {
		margin-bottom: var(--space-3);
	}

	.page-header h1 {
		margin: 0 0 var(--space-1);
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 600;
		color: var(--text);
	}

	.subtitle {
		margin: 0;
		font-size: var(--text-sm);
		color: var(--muted);
	}

	.panel {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--elevation);
	}

	.filter-panel {
		padding: var(--space-3);
		margin-bottom: var(--space-3);
	}

	.filter-form {
		display: flex;
		align-items: flex-end;
		gap: var(--space-2);
		flex-wrap: wrap;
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

	.field input,
	.field textarea {
		font-family: var(--font-body);
		font-size: var(--text-sm);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: var(--space-1) var(--space-2);
		min-height: 44px;
		background: var(--background);
		color: var(--text);
	}

	.field input:focus-visible,
	.field textarea:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.mono-input {
		font-family: var(--font-mono) !important;
	}

	.btn-outline {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		border: 1px solid var(--accent);
		background: var(--surface);
		color: var(--accent);
		border-radius: var(--radius);
		padding: var(--space-1) var(--space-2);
		min-height: 44px;
		cursor: pointer;
		font-family: var(--font-body);
		font-size: var(--text-sm);
	}

	.btn-outline:hover {
		background: var(--background);
	}

	.btn-outline:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
		color: var(--muted);
		padding: var(--space-5) 0;
		text-align: center;
	}

	.empty-state p {
		margin: 0;
		font-size: var(--text-sm);
	}

	.count-label {
		font-size: var(--text-xs);
		color: var(--muted);
		margin: 0 0 var(--space-2);
	}

	.entry-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.entry-card {
		padding: var(--space-3);
	}

	.entry-top {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: var(--space-2);
	}

	.entry-meta {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.entry-date {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: var(--text-md);
		color: var(--text);
	}

	.entry-program {
		font-size: var(--text-xs);
		color: var(--muted);
	}

	.pill {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		border-radius: var(--radius);
		padding: var(--space-1) var(--space-2);
		font-size: var(--text-xs);
		font-weight: 500;
		white-space: nowrap;
	}

	.pill-success {
		background: rgba(47, 107, 58, 0.12);
		color: #2f6b3a;
	}

	.pill-warning {
		background: rgba(138, 109, 31, 0.12);
		color: #8a6d1f;
	}

	.entry-summary {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--text);
		margin: var(--space-2) 0 var(--space-1);
	}

	.entry-provenance {
		font-size: var(--text-xs);
		color: var(--muted);
		margin: 0;
	}

	.correction-note {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		font-size: var(--text-xs);
		color: #8a6d1f;
		margin: var(--space-2) 0 0;
	}

	.entry-actions {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		margin-top: var(--space-2);
	}

	.btn-plain {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		background: none;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		color: var(--text);
		cursor: pointer;
		font-family: var(--font-body);
		font-size: var(--text-sm);
		padding: var(--space-1) var(--space-2);
		min-height: 44px;
	}

	.btn-plain:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	.btn-plain:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.btn-primary-sm {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		border: 1px solid var(--accent);
		background: var(--accent);
		color: #ffffff;
		border-radius: var(--radius);
		padding: var(--space-1) var(--space-2);
		min-height: 44px;
		cursor: pointer;
		font-family: var(--font-body);
		font-size: var(--text-sm);
	}

	.btn-primary-sm:hover {
		opacity: 0.9;
	}

	.btn-primary-sm:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.edit-form {
		margin-top: var(--space-3);
		border-top: 1px solid var(--border);
		padding-top: var(--space-3);
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.field-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		gap: var(--space-2);
	}

	.reason-field textarea {
		resize: vertical;
	}

	.error {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		color: #a3291a;
		background: rgba(163, 41, 26, 0.12);
		border-radius: var(--radius);
		padding: var(--space-1) var(--space-2);
		font-size: var(--text-xs);
		margin: var(--space-2) 0 0;
	}
</style>
