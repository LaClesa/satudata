<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData, PageData } from './$types';

	export let data: PageData;
	export let form: ActionData;

	interface ProgramField {
		key: string;
		label: string;
	}
	interface ProgramRow {
		id: string;
		name: string;
		fields: ProgramField[];
	}
	interface ReportSource {
		programId: string;
		field: string;
	}
	interface MappingFieldRow {
		key: string;
		label: string;
		sources: ReportSource[];
	}
	interface MappingRow {
		id: string;
		name: string;
		fields: MappingFieldRow[];
	}
	interface StaffRow {
		id: string;
		username: string;
		name: string;
		role: 'admin' | 'staff';
	}

	const programs = data.programs as ProgramRow[];
	const mappings = data.mappings as MappingRow[];
	const staffList = data.staff as StaffRow[];
	const currentStaffId = data.currentStaffId as string;

	function emptyProgramField(): ProgramField {
		return { key: '', label: '' };
	}
	function emptyMappingField(): MappingFieldRow {
		return { key: '', label: '', sources: [{ programId: '', field: '' }] };
	}

	let newProgramName = '';
	let newProgramFields: ProgramField[] = [emptyProgramField()];
	$: newProgramFieldsJson = JSON.stringify(newProgramFields);

	function addProgramField() {
		newProgramFields = [...newProgramFields, emptyProgramField()];
	}
	function removeProgramField(index: number) {
		newProgramFields = newProgramFields.filter((_, i) => i !== index);
	}
	function resetNewProgramForm() {
		newProgramName = '';
		newProgramFields = [emptyProgramField()];
	}

	let editingProgramId: string | null = null;
	let editProgramName = '';
	let editProgramFields: ProgramField[] = [];
	$: editProgramFieldsJson = JSON.stringify(editProgramFields);

	function startEditProgram(program: ProgramRow) {
		editingProgramId = program.id;
		editProgramName = program.name;
		editProgramFields = program.fields.map((field) => ({ ...field }));
	}
	function cancelEditProgram() {
		editingProgramId = null;
	}
	function addEditProgramField() {
		editProgramFields = [...editProgramFields, emptyProgramField()];
	}
	function removeEditProgramField(index: number) {
		editProgramFields = editProgramFields.filter((_, i) => i !== index);
	}

	let newMappingName = '';
	let newMappingFields: MappingFieldRow[] = [emptyMappingField()];
	$: newMappingFieldsJson = JSON.stringify(newMappingFields);

	function addMappingField() {
		newMappingFields = [...newMappingFields, emptyMappingField()];
	}
	function removeMappingField(index: number) {
		newMappingFields = newMappingFields.filter((_, i) => i !== index);
	}
	function addMappingSource(fieldIndex: number) {
		newMappingFields = newMappingFields.map((field, i) =>
			i === fieldIndex ? { ...field, sources: [...field.sources, { programId: '', field: '' }] } : field
		);
	}
	function removeMappingSource(fieldIndex: number, sourceIndex: number) {
		newMappingFields = newMappingFields.map((field, i) =>
			i === fieldIndex
				? { ...field, sources: field.sources.filter((_, si) => si !== sourceIndex) }
				: field
		);
	}
	function resetNewMappingForm() {
		newMappingName = '';
		newMappingFields = [emptyMappingField()];
	}

	let editingMappingId: string | null = null;
	let editMappingName = '';
	let editMappingFields: MappingFieldRow[] = [];
	$: editMappingFieldsJson = JSON.stringify(editMappingFields);

	function startEditMapping(mapping: MappingRow) {
		editingMappingId = mapping.id;
		editMappingName = mapping.name;
		editMappingFields = mapping.fields.map((field) => ({
			key: field.key,
			label: field.label,
			sources: field.sources.map((source) => ({ ...source }))
		}));
	}
	function cancelEditMapping() {
		editingMappingId = null;
	}
	function addEditMappingField() {
		editMappingFields = [...editMappingFields, emptyMappingField()];
	}
	function removeEditMappingField(index: number) {
		editMappingFields = editMappingFields.filter((_, i) => i !== index);
	}
	function addEditMappingSource(fieldIndex: number) {
		editMappingFields = editMappingFields.map((field, i) =>
			i === fieldIndex ? { ...field, sources: [...field.sources, { programId: '', field: '' }] } : field
		);
	}
	function removeEditMappingSource(fieldIndex: number, sourceIndex: number) {
		editMappingFields = editMappingFields.map((field, i) =>
			i === fieldIndex
				? { ...field, sources: field.sources.filter((_, si) => si !== sourceIndex) }
				: field
		);
	}

	function fieldsForProgram(programId: string): ProgramField[] {
		return programs.find((program) => program.id === programId)?.fields ?? [];
	}

	let newStaffUsername = '';
	let newStaffName = '';
	let newStaffRole: 'admin' | 'staff' = 'staff';
	let newStaffPassword = '';

	function resetNewStaffForm() {
		newStaffUsername = '';
		newStaffName = '';
		newStaffRole = 'staff';
		newStaffPassword = '';
	}

	let editingStaffId: string | null = null;
	let editStaffName = '';
	let editStaffRole: 'admin' | 'staff' = 'staff';
	let editStaffPassword = '';

	function startEditStaff(member: StaffRow) {
		editingStaffId = member.id;
		editStaffName = member.name;
		editStaffRole = member.role;
		editStaffPassword = '';
	}
	function cancelEditStaff() {
		editingStaffId = null;
	}

	$: if (form && 'programSuccess' in form && form.programSuccess) {
		resetNewProgramForm();
		editingProgramId = null;
	}
	$: if (form && 'mappingSuccess' in form && form.mappingSuccess) {
		resetNewMappingForm();
		editingMappingId = null;
	}
	$: if (form && 'staffSuccess' in form && form.staffSuccess) {
		resetNewStaffForm();
		editingStaffId = null;
	}
</script>

<svelte:head>
	<title>Pengaturan — Satudata</title>
</svelte:head>

<div class="page">
	<h1>Pengaturan</h1>

	<section class="card">
		<h2>Program</h2>
		<p class="hint">Setiap program menentukan kolom data yang diisi pada formulir harian.</p>

		{#if form && 'programError' in form && form.programError}
			<p class="error">{form.programError}</p>
		{/if}

		<table>
			<thead>
				<tr>
					<th>Nama</th>
					<th>Kolom</th>
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each programs as program (program.id)}
					{#if editingProgramId === program.id}
						<tr>
							<td colspan="3">
								<form method="POST" action="?/updateProgram" use:enhance class="inline-form">
									<input type="hidden" name="id" value={program.id} />
									<input type="hidden" name="fieldsJson" value={editProgramFieldsJson} />
									<label>
										Nama program
										<input type="text" name="name" bind:value={editProgramName} required />
									</label>
									<div class="field-rows">
										{#each editProgramFields as field, i (i)}
											<div class="field-row">
												<input type="text" placeholder="kunci_kolom" bind:value={field.key} required />
												<input type="text" placeholder="Label kolom" bind:value={field.label} required />
												<button type="button" class="link-button" on:click={() => removeEditProgramField(i)}>Hapus</button>
											</div>
										{/each}
									</div>
									<button type="button" class="secondary" on:click={addEditProgramField}>Tambah kolom</button>
									<div class="actions">
										<button type="submit">Simpan</button>
										<button type="button" class="secondary" on:click={cancelEditProgram}>Batal</button>
									</div>
								</form>
							</td>
						</tr>
					{:else}
						<tr>
							<td>{program.name}</td>
							<td>{program.fields.map((field) => field.label).join(', ')}</td>
							<td class="row-actions">
								<button type="button" class="link-button" on:click={() => startEditProgram(program)}>Ubah</button>
								<form
									method="POST"
									action="?/deleteProgram"
									use:enhance={({ cancel }) => {
										if (!confirm(`Hapus program "${program.name}"?`)) cancel();
									}}
								>
									<input type="hidden" name="id" value={program.id} />
									<button type="submit" class="link-button danger">Hapus</button>
								</form>
							</td>
						</tr>
					{/if}
				{:else}
					<tr>
						<td colspan="3" class="empty">Belum ada program.</td>
					</tr>
				{/each}
			</tbody>
		</table>

		<h3>Tambah program</h3>
		<form method="POST" action="?/createProgram" use:enhance class="inline-form">
			<input type="hidden" name="fieldsJson" value={newProgramFieldsJson} />
			<label>
				Nama program
				<input type="text" name="name" bind:value={newProgramName} placeholder="Imunisasi" required />
			</label>
			<div class="field-rows">
				{#each newProgramFields as field, i (i)}
					<div class="field-row">
						<input type="text" placeholder="kunci_kolom" bind:value={field.key} required />
						<input type="text" placeholder="Label kolom" bind:value={field.label} required />
						<button type="button" class="link-button" on:click={() => removeProgramField(i)}>Hapus</button>
					</div>
				{/each}
			</div>
			<button type="button" class="secondary" on:click={addProgramField}>Tambah kolom</button>
			<div class="actions">
				<button type="submit">Simpan program</button>
			</div>
		</form>
	</section>

	<section class="card">
		<h2>Format laporan</h2>
		<p class="hint">Setiap baris laporan dapat menjumlahkan kolom dari satu atau lebih program.</p>

		{#if form && 'mappingError' in form && form.mappingError}
			<p class="error">{form.mappingError}</p>
		{/if}

		<table>
			<thead>
				<tr>
					<th>Nama</th>
					<th>Baris</th>
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each mappings as mapping (mapping.id)}
					{#if editingMappingId === mapping.id}
						<tr>
							<td colspan="3">
								<form method="POST" action="?/updateMapping" use:enhance class="inline-form">
									<input type="hidden" name="id" value={mapping.id} />
									<input type="hidden" name="fieldsJson" value={editMappingFieldsJson} />
									<label>
										Nama format laporan
										<input type="text" name="name" bind:value={editMappingName} required />
									</label>
									<div class="mapping-fields">
										{#each editMappingFields as field, fi (fi)}
											<div class="mapping-field">
												<div class="field-row">
													<input type="text" placeholder="kunci_baris" bind:value={field.key} required />
													<input type="text" placeholder="Label baris" bind:value={field.label} required />
													<button type="button" class="link-button" on:click={() => removeEditMappingField(fi)}>Hapus baris</button>
												</div>
												{#each field.sources as source, si (si)}
													<div class="source-row">
														<select bind:value={source.programId} required>
															<option value="" disabled>Pilih program</option>
															{#each programs as program (program.id)}
																<option value={program.id}>{program.name}</option>
															{/each}
														</select>
														<select bind:value={source.field} required>
															<option value="" disabled>Pilih kolom</option>
															{#each fieldsForProgram(source.programId) as pf (pf.key)}
																<option value={pf.key}>{pf.label}</option>
															{/each}
														</select>
														<button type="button" class="link-button" on:click={() => removeEditMappingSource(fi, si)}>Hapus sumber</button>
													</div>
												{/each}
												<button type="button" class="secondary small" on:click={() => addEditMappingSource(fi)}>Tambah sumber</button>
											</div>
										{/each}
									</div>
									<button type="button" class="secondary" on:click={addEditMappingField}>Tambah baris</button>
									<div class="actions">
										<button type="submit">Simpan</button>
										<button type="button" class="secondary" on:click={cancelEditMapping}>Batal</button>
									</div>
								</form>
							</td>
						</tr>
					{:else}
						<tr>
							<td>{mapping.name}</td>
							<td>{mapping.fields.map((field) => field.label).join(', ')}</td>
							<td class="row-actions">
								<button type="button" class="link-button" on:click={() => startEditMapping(mapping)}>Ubah</button>
								<form
									method="POST"
									action="?/deleteMapping"
									use:enhance={({ cancel }) => {
										if (!confirm(`Hapus format laporan "${mapping.name}"?`)) cancel();
									}}
								>
									<input type="hidden" name="id" value={mapping.id} />
									<button type="submit" class="link-button danger">Hapus</button>
								</form>
							</td>
						</tr>
					{/if}
				{:else}
					<tr>
						<td colspan="3" class="empty">Belum ada format laporan.</td>
					</tr>
				{/each}
			</tbody>
		</table>

		<h3>Tambah format laporan</h3>
		<form method="POST" action="?/createMapping" use:enhance class="inline-form">
			<input type="hidden" name="fieldsJson" value={newMappingFieldsJson} />
			<label>
				Nama format laporan
				<input type="text" name="name" bind:value={newMappingName} placeholder="LB3 Gizi" required />
			</label>
			<div class="mapping-fields">
				{#each newMappingFields as field, fi (fi)}
					<div class="mapping-field">
						<div class="field-row">
							<input type="text" placeholder="kunci_baris" bind:value={field.key} required />
							<input type="text" placeholder="Label baris" bind:value={field.label} required />
							<button type="button" class="link-button" on:click={() => removeMappingField(fi)}>Hapus baris</button>
						</div>
						{#each field.sources as source, si (si)}
							<div class="source-row">
								<select bind:value={source.programId} required>
									<option value="" disabled>Pilih program</option>
									{#each programs as program (program.id)}
										<option value={program.id}>{program.name}</option>
									{/each}
								</select>
								<select bind:value={source.field} required>
									<option value="" disabled>Pilih kolom</option>
									{#each fieldsForProgram(source.programId) as pf (pf.key)}
										<option value={pf.key}>{pf.label}</option>
									{/each}
								</select>
								<button type="button" class="link-button" on:click={() => removeMappingSource(fi, si)}>Hapus sumber</button>
							</div>
						{/each}
						<button type="button" class="secondary small" on:click={() => addMappingSource(fi)}>Tambah sumber</button>
					</div>
				{/each}
			</div>
			<button type="button" class="secondary" on:click={addMappingField}>Tambah baris</button>
			<div class="actions">
				<button type="submit">Simpan format laporan</button>
			</div>
		</form>
	</section>

	<section class="card">
		<h2>Pengguna</h2>
		<p class="hint">Akun digunakan untuk masuk dan mencatat entri harian.</p>

		{#if form && 'staffError' in form && form.staffError}
			<p class="error">{form.staffError}</p>
		{/if}

		<table>
			<thead>
				<tr>
					<th>Pengguna</th>
					<th>Nama</th>
					<th>Peran</th>
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each staffList as member (member.id)}
					{#if editingStaffId === member.id}
						<tr>
							<td colspan="4">
								<form method="POST" action="?/updateStaff" use:enhance class="inline-form">
									<input type="hidden" name="id" value={member.id} />
									<label>
										Nama
										<input type="text" name="name" bind:value={editStaffName} required />
									</label>
									<label>
										Peran
										<select name="role" bind:value={editStaffRole}>
											<option value="staff">Staf</option>
											<option value="admin">Admin</option>
										</select>
									</label>
									<label>
										Kata sandi baru (kosongkan jika tidak diubah)
										<input type="password" name="password" bind:value={editStaffPassword} minlength="8" />
									</label>
									<div class="actions">
										<button type="submit">Simpan</button>
										<button type="button" class="secondary" on:click={cancelEditStaff}>Batal</button>
									</div>
								</form>
							</td>
						</tr>
					{:else}
						<tr>
							<td>{member.username}</td>
							<td>{member.name}</td>
							<td>{member.role === 'admin' ? 'Admin' : 'Staf'}</td>
							<td class="row-actions">
								<button type="button" class="link-button" on:click={() => startEditStaff(member)}>Ubah</button>
								{#if member.id !== currentStaffId}
									<form
										method="POST"
										action="?/deleteStaff"
										use:enhance={({ cancel }) => {
											if (!confirm(`Hapus pengguna "${member.username}"?`)) cancel();
										}}
									>
										<input type="hidden" name="id" value={member.id} />
										<button type="submit" class="link-button danger">Hapus</button>
									</form>
								{/if}
							</td>
						</tr>
					{/if}
				{:else}
					<tr>
						<td colspan="4" class="empty">Belum ada pengguna.</td>
					</tr>
				{/each}
			</tbody>
		</table>

		<h3>Tambah pengguna</h3>
		<form method="POST" action="?/createStaff" use:enhance class="inline-form">
			<label>
				Nama pengguna
				<input type="text" name="username" bind:value={newStaffUsername} placeholder="siti" required />
			</label>
			<label>
				Nama
				<input type="text" name="name" bind:value={newStaffName} placeholder="Siti Rahma" required />
			</label>
			<label>
				Peran
				<select name="role" bind:value={newStaffRole}>
					<option value="staff">Staf</option>
					<option value="admin">Admin</option>
				</select>
			</label>
			<label>
				Kata sandi
				<input type="password" name="password" bind:value={newStaffPassword} minlength="8" required />
			</label>
			<div class="actions">
				<button type="submit">Simpan pengguna</button>
			</div>
		</form>
	</section>
</div>

<style>
	.page {
		font-family: 'IBM Plex Sans', sans-serif;
		color: #1f1d1a;
		background: #f4f3ef;
		padding: 1.5rem;
		max-width: 960px;
		margin: 0 auto;
	}
	h1 {
		font-size: 1.5rem;
		margin-bottom: 1rem;
	}
	h2 {
		font-size: 1.15rem;
		margin: 0 0 0.25rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 1.25rem 0 0.5rem;
		color: #5c584f;
	}
	.hint {
		color: #5c584f;
		font-size: 0.85rem;
		margin: 0 0 1rem;
	}
	.card {
		background: #ffffff;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 1.25rem;
		margin-bottom: 1.5rem;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		text-align: left;
		padding: 0.5rem 0.4rem;
		border-bottom: 1px solid #c7c2b8;
		vertical-align: top;
	}
	th {
		color: #5c584f;
		font-weight: 600;
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}
	.empty {
		color: #5c584f;
		text-align: center;
	}
	.row-actions {
		white-space: nowrap;
	}
	.row-actions form {
		display: inline;
	}
	.link-button {
		background: none;
		border: none;
		color: #8a3b1f;
		cursor: pointer;
		font-family: inherit;
		font-size: 0.85rem;
		padding: 0.15rem 0.3rem;
		text-decoration: underline;
	}
	.link-button.danger {
		color: #8a3b1f;
	}
	.inline-form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-top: 0.75rem;
		padding: 0.9rem;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		background: #f4f3ef;
	}
	label {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.85rem;
		color: #5c584f;
	}
	input,
	select {
		font-family: 'IBM Plex Mono', monospace;
		font-size: 0.9rem;
		padding: 0.45rem 0.55rem;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		background: #ffffff;
		color: #1f1d1a;
	}
	input:focus,
	select:focus {
		outline: 2px solid #8a3b1f;
		outline-offset: 1px;
	}
	.field-rows,
	.mapping-fields {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.field-row {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	.field-row input {
		flex: 1;
	}
	.mapping-field {
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 0.6rem;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		background: #ffffff;
	}
	.source-row {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		padding-left: 0.75rem;
	}
	.source-row select {
		flex: 1;
	}
	button {
		font-family: 'IBM Plex Sans', sans-serif;
		font-size: 0.9rem;
		padding: 0.5rem 1rem;
		border-radius: 2px;
		border: 1px solid #8a3b1f;
		background: #8a3b1f;
		color: #ffffff;
		cursor: pointer;
		width: fit-content;
	}
	button.secondary {
		background: #ffffff;
		color: #8a3b1f;
	}
	button.secondary.small {
		padding: 0.3rem 0.6rem;
		font-size: 0.8rem;
	}
	.actions {
		display: flex;
		gap: 0.5rem;
	}
	.error {
		color: #8a3b1f;
		background: #ffffff;
		border: 1px solid #8a3b1f;
		border-radius: 2px;
		padding: 0.5rem 0.75rem;
		font-size: 0.85rem;
		margin-bottom: 0.75rem;
	}
</style>
