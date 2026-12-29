<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData, PageData } from './$types';
	import type { MappingOperation } from '$lib/types';
	import SettingsIcon from 'lucide-svelte/icons/settings';
	import ClipboardList from 'lucide-svelte/icons/clipboard-list';
	import FileOutput from 'lucide-svelte/icons/file-output';
	import Users from 'lucide-svelte/icons/users';
	import Plus from 'lucide-svelte/icons/plus';
	import Pencil from 'lucide-svelte/icons/pencil';
	import Trash2 from 'lucide-svelte/icons/trash-2';
	import X from 'lucide-svelte/icons/x';
	import Check from 'lucide-svelte/icons/check';
	import AlertTriangle from 'lucide-svelte/icons/triangle-alert';
	import Inbox from 'lucide-svelte/icons/inbox';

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
	interface MappingFieldRow {
		reportField: string;
		targetKey: string;
		targetLabel: string;
		operation: MappingOperation;
		sourceProgramId: string;
		sourceFieldKeys: string[];
		constantValue?: number;
	}
	interface MappingRow {
		id: string;
		name: string;
		period: 'daily' | 'monthly';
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
		return {
			reportField: '',
			targetKey: '',
			targetLabel: '',
			operation: 'sum',
			sourceProgramId: '',
			sourceFieldKeys: []
		};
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
	let newMappingPeriod: 'daily' | 'monthly' = 'daily';
	let newMappingFields: MappingFieldRow[] = [emptyMappingField()];
	$: newMappingFieldsJson = JSON.stringify(newMappingFields);

	function addMappingField() {
		newMappingFields = [...newMappingFields, emptyMappingField()];
	}
	function removeMappingField(index: number) {
		newMappingFields = newMappingFields.filter((_, i) => i !== index);
	}
	function toggleNewMappingFieldKey(fieldIndex: number, key: string, checked: boolean) {
		newMappingFields = newMappingFields.map((field, i) => {
			if (i !== fieldIndex) return field;
			const sourceFieldKeys = checked
				? [...field.sourceFieldKeys, key]
				: field.sourceFieldKeys.filter((k) => k !== key);
			return { ...field, sourceFieldKeys };
		});
	}
	function handleNewMappingFieldKeyChange(fieldIndex: number, key: string, e: Event) {
		const checked = (e.currentTarget as HTMLInputElement).checked;
		toggleNewMappingFieldKey(fieldIndex, key, checked);
	}
	function resetNewMappingForm() {
		newMappingName = '';
		newMappingPeriod = 'daily';
		newMappingFields = [emptyMappingField()];
	}

	let editingMappingId: string | null = null;
	let editMappingName = '';
	let editMappingPeriod: 'daily' | 'monthly' = 'daily';
	let editMappingFields: MappingFieldRow[] = [];
	$: editMappingFieldsJson = JSON.stringify(editMappingFields);

	function startEditMapping(mapping: MappingRow) {
		editingMappingId = mapping.id;
		editMappingName = mapping.name;
		editMappingPeriod = mapping.period;
		editMappingFields = mapping.fields.map((field) => ({
			...field,
			sourceFieldKeys: [...field.sourceFieldKeys]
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
	function toggleEditMappingFieldKey(fieldIndex: number, key: string, checked: boolean) {
		editMappingFields = editMappingFields.map((field, i) => {
			if (i !== fieldIndex) return field;
			const sourceFieldKeys = checked
				? [...field.sourceFieldKeys, key]
				: field.sourceFieldKeys.filter((k) => k !== key);
			return { ...field, sourceFieldKeys };
		});
	}
	function handleEditMappingFieldKeyChange(fieldIndex: number, key: string, e: Event) {
		const checked = (e.currentTarget as HTMLInputElement).checked;
		toggleEditMappingFieldKey(fieldIndex, key, checked);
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
	<header class="page-head">
		<span class="page-icon"><SettingsIcon size={26} /></span>
		<div>
			<h1>Pengaturan</h1>
			<p class="subtitle">Kelola program, format laporan, dan pengguna puskesmas.</p>
		</div>
	</header>

	<section class="panel">
		<div class="panel-head">
			<ClipboardList size={18} />
			<h2>Program</h2>
		</div>
		<p class="hint">Setiap program menentukan kolom data yang diisi pada formulir harian.</p>

		{#if form && 'programError' in form && form.programError}
			<p class="pill pill-danger"><AlertTriangle size={14} />{form.programError}</p>
		{/if}

		<div class="table-wrap">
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
													<button type="button" class="icon-btn" on:click={() => removeEditProgramField(i)}><X size={14} />Hapus</button>
												</div>
											{/each}
										</div>
										<button type="button" class="btn outline small" on:click={addEditProgramField}><Plus size={14} />Tambah kolom</button>
										<div class="actions">
											<button type="submit" class="btn primary"><Check size={14} />Simpan</button>
											<button type="button" class="btn outline" on:click={cancelEditProgram}><X size={14} />Batal</button>
										</div>
									</form>
								</td>
							</tr>
						{:else}
							<tr>
								<td class="name-cell">{program.name}</td>
								<td class="muted-cell">{program.fields.map((field) => field.label).join(', ')}</td>
								<td class="row-actions">
									<button type="button" class="icon-btn" on:click={() => startEditProgram(program)}><Pencil size={14} />Ubah</button>
									<form
										method="POST"
										action="?/deleteProgram"
										use:enhance={({ cancel }) => {
											if (!confirm(`Hapus program "${program.name}"?`)) cancel();
										}}
									>
										<input type="hidden" name="id" value={program.id} />
										<button type="submit" class="icon-btn danger"><Trash2 size={14} />Hapus</button>
									</form>
								</td>
							</tr>
						{/if}
					{:else}
						<tr>
							<td colspan="3" class="empty-state">
								<Inbox size={18} />
								<span>Belum ada program.</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="subform">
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
							<button type="button" class="icon-btn" on:click={() => removeProgramField(i)}><X size={14} />Hapus</button>
						</div>
					{/each}
				</div>
				<button type="button" class="btn outline small" on:click={addProgramField}><Plus size={14} />Tambah kolom</button>
				<div class="actions">
					<button type="submit" class="btn primary"><Plus size={14} />Simpan program</button>
				</div>
			</form>
		</div>
	</section>

	<section class="panel">
		<div class="panel-head">
			<FileOutput size={18} />
			<h2>Format laporan</h2>
		</div>
		<p class="hint">Setiap baris laporan dapat menjumlahkan kolom dari satu program.</p>

		{#if form && 'mappingError' in form && form.mappingError}
			<p class="pill pill-danger"><AlertTriangle size={14} />{form.mappingError}</p>
		{/if}

		<div class="table-wrap">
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
										<label>
											Periode
											<select name="period" bind:value={editMappingPeriod}>
												<option value="daily">Harian</option>
												<option value="monthly">Bulanan</option>
											</select>
										</label>
										<div class="mapping-fields">
											{#each editMappingFields as field, fi (fi)}
												<div class="mapping-field">
													<div class="field-row">
														<input type="text" placeholder="kolom_laporan" bind:value={field.reportField} required />
														<input type="text" placeholder="kunci_target" bind:value={field.targetKey} required />
														<input type="text" placeholder="Label target" bind:value={field.targetLabel} required />
														<button type="button" class="icon-btn" on:click={() => removeEditMappingField(fi)}><X size={14} />Hapus baris</button>
													</div>
													<label>
														Operasi
														<select bind:value={field.operation}>
															<option value="sum">Jumlahkan</option>
															<option value="copy">Salin</option>
															<option value="constant">Konstanta</option>
														</select>
													</label>
													{#if field.operation === 'constant'}
														<label>
															Nilai konstanta
															<input type="number" bind:value={field.constantValue} required />
														</label>
													{:else}
														<label>
															Program sumber
															<select bind:value={field.sourceProgramId} required>
																<option value="" disabled>Pilih program</option>
																{#each programs as program (program.id)}
																	<option value={program.id}>{program.name}</option>
																{/each}
															</select>
														</label>
														<div class="source-row">
															{#each fieldsForProgram(field.sourceProgramId) as pf (pf.key)}
																<label class="checkbox">
																	<input
																		type="checkbox"
																		checked={field.sourceFieldKeys.includes(pf.key)}
																		on:change={(e) => handleEditMappingFieldKeyChange(fi, pf.key, e)}
																	/>
																	{pf.label}
																</label>
															{/each}
														</div>
													{/if}
												</div>
											{/each}
										</div>
										<button type="button" class="btn outline small" on:click={addEditMappingField}><Plus size={14} />Tambah baris</button>
										<div class="actions">
											<button type="submit" class="btn primary"><Check size={14} />Simpan</button>
											<button type="button" class="btn outline" on:click={cancelEditMapping}><X size={14} />Batal</button>
										</div>
									</form>
								</td>
							</tr>
						{:else}
							<tr>
								<td class="name-cell">{mapping.name}</td>
								<td class="muted-cell">{mapping.fields.map((field) => field.targetLabel).join(', ')}</td>
								<td class="row-actions">
									<button type="button" class="icon-btn" on:click={() => startEditMapping(mapping)}><Pencil size={14} />Ubah</button>
									<form
										method="POST"
										action="?/deleteMapping"
										use:enhance={({ cancel }) => {
											if (!confirm(`Hapus format laporan "${mapping.name}"?`)) cancel();
										}}
									>
										<input type="hidden" name="id" value={mapping.id} />
										<button type="submit" class="icon-btn danger"><Trash2 size={14} />Hapus</button>
									</form>
								</td>
							</tr>
						{/if}
					{:else}
						<tr>
							<td colspan="3" class="empty-state">
								<Inbox size={18} />
								<span>Belum ada format laporan.</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="subform">
			<h3>Tambah format laporan</h3>
			<form method="POST" action="?/createMapping" use:enhance class="inline-form">
				<input type="hidden" name="fieldsJson" value={newMappingFieldsJson} />
				<label>
					Nama format laporan
					<input type="text" name="name" bind:value={newMappingName} placeholder="LB3 Gizi" required />
				</label>
				<label>
					Periode
					<select name="period" bind:value={newMappingPeriod}>
						<option value="daily">Harian</option>
						<option value="monthly">Bulanan</option>
					</select>
				</label>
				<div class="mapping-fields">
					{#each newMappingFields as field, fi (fi)}
						<div class="mapping-field">
							<div class="field-row">
								<input type="text" placeholder="kolom_laporan" bind:value={field.reportField} required />
								<input type="text" placeholder="kunci_target" bind:value={field.targetKey} required />
								<input type="text" placeholder="Label target" bind:value={field.targetLabel} required />
								<button type="button" class="icon-btn" on:click={() => removeMappingField(fi)}><X size={14} />Hapus baris</button>
							</div>
							<label>
								Operasi
								<select bind:value={field.operation}>
									<option value="sum">Jumlahkan</option>
									<option value="copy">Salin</option>
									<option value="constant">Konstanta</option>
								</select>
							</label>
							{#if field.operation === 'constant'}
								<label>
									Nilai konstanta
									<input type="number" bind:value={field.constantValue} required />
								</label>
							{:else}
								<label>
									Program sumber
									<select bind:value={field.sourceProgramId} required>
										<option value="" disabled>Pilih program</option>
										{#each programs as program (program.id)}
											<option value={program.id}>{program.name}</option>
										{/each}
									</select>
								</label>
								<div class="source-row">
									{#each fieldsForProgram(field.sourceProgramId) as pf (pf.key)}
										<label class="checkbox">
											<input
												type="checkbox"
												checked={field.sourceFieldKeys.includes(pf.key)}
												on:change={(e) => handleNewMappingFieldKeyChange(fi, pf.key, e)}
											/>
											{pf.label}
										</label>
									{/each}
								</div>
							{/if}
						</div>
					{/each}
				</div>
				<button type="button" class="btn outline small" on:click={addMappingField}><Plus size={14} />Tambah baris</button>
				<div class="actions">
					<button type="submit" class="btn primary"><Plus size={14} />Simpan format laporan</button>
				</div>
			</form>
		</div>
	</section>

	<section class="panel">
		<div class="panel-head">
			<Users size={18} />
			<h2>Pengguna</h2>
		</div>
		<p class="hint">Akun digunakan untuk masuk dan mencatat entri harian.</p>

		{#if form && 'staffError' in form && form.staffError}
			<p class="pill pill-danger"><AlertTriangle size={14} />{form.staffError}</p>
		{/if}

		<div class="table-wrap">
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
											<button type="submit" class="btn primary"><Check size={14} />Simpan</button>
											<button type="button" class="btn outline" on:click={cancelEditStaff}><X size={14} />Batal</button>
										</div>
									</form>
								</td>
							</tr>
						{:else}
							<tr>
								<td class="mono-cell">{member.username}</td>
								<td class="name-cell">{member.name}</td>
								<td><span class="badge">{member.role === 'admin' ? 'Admin' : 'Staf'}</span></td>
								<td class="row-actions">
									<button type="button" class="icon-btn" on:click={() => startEditStaff(member)}><Pencil size={14} />Ubah</button>
									{#if member.id !== currentStaffId}
										<form
											method="POST"
											action="?/deleteStaff"
											use:enhance={({ cancel }) => {
												if (!confirm(`Hapus pengguna "${member.username}"?`)) cancel();
											}}
										>
											<input type="hidden" name="id" value={member.id} />
											<button type="submit" class="icon-btn danger"><Trash2 size={14} />Hapus</button>
										</form>
									{/if}
								</td>
							</tr>
						{/if}
					{:else}
						<tr>
							<td colspan="4" class="empty-state">
								<Inbox size={18} />
								<span>Belum ada pengguna.</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="subform">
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
					<button type="submit" class="btn primary"><Plus size={14} />Simpan pengguna</button>
				</div>
			</form>
		</div>
	</section>
</div>

<style>
	.page {
		font-family: var(--font-body);
		color: var(--text);
		max-width: 1100px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.page-head {
		display: flex;
		align-items: flex-start;
		gap: var(--space-2);
	}

	.page-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--accent);
		margin-top: 2px;
	}

	h1 {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 600;
		margin: 0;
		line-height: 1.1;
	}

	.subtitle {
		color: var(--muted);
		font-size: var(--text-sm);
		margin: var(--space-1) 0 0;
	}

	.panel {
		background: var(--surface);
		box-shadow: var(--elevation);
		border-radius: var(--radius);
		padding: var(--space-3);
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.panel-head {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		color: var(--accent);
	}

	h2 {
		font-family: var(--font-display);
		font-size: var(--text-md);
		font-weight: 600;
		color: var(--text);
		margin: 0;
	}

	h3 {
		font-family: var(--font-display);
		font-size: var(--text-sm);
		font-weight: 600;
		color: var(--text);
		margin: 0 0 var(--space-2);
	}

	.hint {
		color: var(--muted);
		font-size: var(--text-xs);
		margin: calc(var(--space-1) * -1) 0 0;
	}

	.pill {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		border-radius: var(--radius);
		padding: var(--space-1) var(--space-2);
		font-size: var(--text-xs);
		width: fit-content;
		margin: 0;
	}

	.pill-danger {
		background: rgba(163, 41, 26, 0.12);
		color: var(--danger);
	}

	.table-wrap {
		overflow-x: auto;
		border-top: 1px solid var(--border);
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-sm);
	}

	th,
	td {
		text-align: left;
		padding: var(--space-2) var(--space-1);
		border-bottom: 1px solid var(--border);
		vertical-align: top;
	}

	th {
		color: var(--muted);
		font-weight: 600;
		font-size: var(--text-xs);
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	.name-cell {
		font-weight: 500;
	}

	.muted-cell {
		color: var(--muted);
	}

	.mono-cell {
		font-family: var(--font-mono);
	}

	.badge {
		display: inline-flex;
		align-items: center;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 2px var(--space-1);
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--text);
		background: var(--background);
	}

	.empty-state {
		text-align: center;
		color: var(--muted);
		padding: var(--space-4) var(--space-1);
	}

	.empty-state span {
		display: block;
		margin-top: var(--space-1);
		font-size: var(--text-sm);
	}

	.row-actions {
		white-space: nowrap;
	}

	.row-actions form {
		display: inline;
	}

	.icon-btn {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		background: none;
		border: none;
		color: var(--muted);
		cursor: pointer;
		font-family: var(--font-body);
		font-size: var(--text-xs);
		padding: var(--space-1) var(--space-1);
		min-height: 44px;
		border-radius: var(--radius);
	}

	.icon-btn:hover {
		color: var(--accent);
		background: var(--background);
	}

	.icon-btn:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.icon-btn.danger:hover {
		color: var(--danger);
	}

	.subform {
		border-top: 1px solid var(--border);
		padding-top: var(--space-3);
	}

	.inline-form {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-3);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--background);
	}

	label {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		font-size: var(--text-xs);
		color: var(--muted);
	}

	label.checkbox {
		flex-direction: row;
		align-items: center;
		gap: var(--space-1);
	}

	input,
	select {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		padding: var(--space-1) var(--space-2);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
		min-height: 44px;
	}

	label.checkbox input {
		min-height: auto;
		width: auto;
	}

	input:focus,
	select:focus {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.field-rows,
	.mapping-fields {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	.field-row {
		display: flex;
		gap: var(--space-1);
		align-items: center;
		flex-wrap: wrap;
	}

	.field-row input {
		flex: 1;
		min-width: 120px;
	}

	.mapping-field {
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: var(--space-2);
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		background: var(--surface);
	}

	.source-row {
		display: flex;
		gap: var(--space-2);
		align-items: center;
		flex-wrap: wrap;
		padding-left: var(--space-2);
	}

	.btn {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		font-family: var(--font-body);
		font-size: var(--text-sm);
		padding: 0 var(--space-3);
		min-height: 44px;
		border-radius: var(--radius);
		cursor: pointer;
		width: fit-content;
	}

	.btn.primary {
		border: 1px solid var(--accent);
		background: var(--accent);
		color: var(--on-accent);
	}

	.btn.primary:hover {
		background: #752f18;
		border-color: #752f18;
	}

	.btn.outline {
		border: 1px solid var(--border);
		background: var(--surface);
		color: var(--accent);
	}

	.btn.outline:hover {
		border-color: var(--accent);
	}

	.btn.small {
		min-height: 36px;
		font-size: var(--text-xs);
		padding: 0 var(--space-2);
	}

	.btn:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.actions {
		display: flex;
		gap: var(--space-1);
	}
</style>
