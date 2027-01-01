import { hashPassword } from './server/auth';
import {
	createProgram,
	createStaff,
	createReportMapping,
	getProgramByCode,
	getStaffByUsername,
	setEntryVerified,
	upsertEntry
} from './server/repository';
import type { NewProgramInput } from './server/repository';
import type { ProgramField, ReportMappingField, Role, Staff } from './types';

function isoDate(offsetDays: number): string {
	const d = new Date();
	d.setDate(d.getDate() - offsetDays);
	return d.toISOString().slice(0, 10);
}

export const demoPrograms: NewProgramInput[] = [
	{
		code: 'posyandu',
		name: 'Posyandu',
		active: true,
		fields: [
			{ key: 'balita_ditimbang', label: 'Balita Ditimbang', unit: 'anak' },
			{ key: 'balita_naik_bb', label: 'Balita Naik BB', unit: 'anak' },
			{ key: 'ibu_hamil_periksa', label: 'Ibu Hamil Diperiksa', unit: 'orang' }
		] as ProgramField[]
	},
	{
		code: 'imunisasi',
		name: 'Imunisasi',
		active: true,
		fields: [
			{ key: 'bcg', label: 'BCG', unit: 'dosis' },
			{ key: 'polio', label: 'Polio', unit: 'dosis' },
			{ key: 'campak', label: 'Campak', unit: 'dosis' }
		] as ProgramField[]
	},
	{
		code: 'kia',
		name: 'KIA',
		active: true,
		fields: [
			{ key: 'kunjungan_bumil', label: 'Kunjungan Ibu Hamil', unit: 'orang' },
			{ key: 'persalinan_nakes', label: 'Persalinan oleh Nakes', unit: 'orang' },
			{ key: 'kunjungan_nifas', label: 'Kunjungan Nifas', unit: 'orang' }
		] as ProgramField[]
	},
	{
		code: 'gizi',
		name: 'Gizi',
		active: true,
		fields: [
			{ key: 'balita_gizi_kurang', label: 'Balita Gizi Kurang', unit: 'anak' },
			{ key: 'balita_gizi_buruk', label: 'Balita Gizi Buruk', unit: 'anak' },
			{ key: 'pmt_diberikan', label: 'PMT Diberikan', unit: 'paket' }
		] as ProgramField[]
	},
	{
		code: 'tb',
		name: 'TB (SITB)',
		active: true,
		fields: [
			{ key: 'terduga_tb', label: 'Terduga TB', unit: 'orang' },
			{ key: 'kasus_tb_baru', label: 'Kasus TB Baru', unit: 'orang' },
			{ key: 'pengobatan_selesai', label: 'Pengobatan Selesai', unit: 'orang' }
		] as ProgramField[]
	},
	{
		code: 'hiv',
		name: 'HIV (SIHA)',
		active: true,
		fields: [
			{ key: 'skrining_hiv', label: 'Skrining HIV', unit: 'orang' },
			{ key: 'kasus_reaktif', label: 'Kasus Reaktif', unit: 'orang' }
		] as ProgramField[]
	}
];

export const demoStaff: Array<Omit<Staff, 'id' | 'passwordHash' | 'createdAt'> & { password: string }> = [
	{ username: 'admin', name: 'Admin Puskesmas', role: 'admin' as Role, password: 'admin12345' },
	{ username: 'siti.marlina', name: 'Siti Marlina', role: 'staff' as Role, password: 'siti12345' },
	{ username: 'budi.santoso', name: 'Budi Santoso', role: 'staff' as Role, password: 'budi12345' },
	{ username: 'rina.wulandari', name: 'Rina Wulandari', role: 'staff' as Role, password: 'rina12345' }
];

interface DemoEntry {
	programCode: string;
	date: string;
	counts: Record<string, number>;
	staffUsername: string;
	verified: boolean;
	notes?: string;
}

export const demoEntries: DemoEntry[] = [
	{ programCode: 'posyandu', date: isoDate(0), counts: { balita_ditimbang: 42, balita_naik_bb: 35, ibu_hamil_periksa: 8 }, staffUsername: 'siti.marlina', verified: false },
	{ programCode: 'posyandu', date: isoDate(1), counts: { balita_ditimbang: 38, balita_naik_bb: 30, ibu_hamil_periksa: 6 }, staffUsername: 'siti.marlina', verified: true },
	{ programCode: 'posyandu', date: isoDate(3), counts: { balita_ditimbang: 45, balita_naik_bb: 40, ibu_hamil_periksa: 9 }, staffUsername: 'budi.santoso', verified: true },
	{ programCode: 'posyandu', date: isoDate(7), counts: { balita_ditimbang: 33, balita_naik_bb: 28, ibu_hamil_periksa: 5 }, staffUsername: 'siti.marlina', verified: true },
	{ programCode: 'imunisasi', date: isoDate(0), counts: { bcg: 3, polio: 5, campak: 2 }, staffUsername: 'rina.wulandari', verified: false },
	{ programCode: 'imunisasi', date: isoDate(2), counts: { bcg: 4, polio: 6, campak: 3 }, staffUsername: 'rina.wulandari', verified: true },
	{ programCode: 'imunisasi', date: isoDate(5), counts: { bcg: 2, polio: 4, campak: 1 }, staffUsername: 'rina.wulandari', verified: true, notes: 'Stok vaksin campak menipis' },
	{ programCode: 'kia', date: isoDate(0), counts: { kunjungan_bumil: 7, persalinan_nakes: 1, kunjungan_nifas: 2 }, staffUsername: 'budi.santoso', verified: false },
	{ programCode: 'kia', date: isoDate(1), counts: { kunjungan_bumil: 5, persalinan_nakes: 0, kunjungan_nifas: 3 }, staffUsername: 'budi.santoso', verified: true },
	{ programCode: 'kia', date: isoDate(4), counts: { kunjungan_bumil: 9, persalinan_nakes: 2, kunjungan_nifas: 1 }, staffUsername: 'budi.santoso', verified: true },
	{ programCode: 'gizi', date: isoDate(0), counts: { balita_gizi_kurang: 3, balita_gizi_buruk: 0, pmt_diberikan: 12 }, staffUsername: 'siti.marlina', verified: false },
	{ programCode: 'gizi', date: isoDate(2), counts: { balita_gizi_kurang: 4, balita_gizi_buruk: 1, pmt_diberikan: 15 }, staffUsername: 'siti.marlina', verified: true, notes: '1 kasus gizi buruk dirujuk ke RS' },
	{ programCode: 'tb', date: isoDate(1), counts: { terduga_tb: 6, kasus_tb_baru: 1, pengobatan_selesai: 2 }, staffUsername: 'rina.wulandari', verified: true },
	{ programCode: 'tb', date: isoDate(6), counts: { terduga_tb: 4, kasus_tb_baru: 0, pengobatan_selesai: 1 }, staffUsername: 'rina.wulandari', verified: true },
	{ programCode: 'hiv', date: isoDate(2), counts: { skrining_hiv: 10, kasus_reaktif: 0 }, staffUsername: 'budi.santoso', verified: true },
	{ programCode: 'hiv', date: isoDate(8), counts: { skrining_hiv: 8, kasus_reaktif: 1 }, staffUsername: 'budi.santoso', verified: true, notes: 'Kasus reaktif dirujuk untuk konfirmasi' }
];

interface DemoMappingField extends Omit<ReportMappingField, 'sourceProgramId'> {
	sourceProgramCode: string;
}

interface DemoMapping {
	name: string;
	reportName: string;
	description?: string;
	period: 'daily' | 'monthly';
	fields: DemoMappingField[];
}

export const demoReportMappings: DemoMapping[] = [
	{
		name: 'rekap_bulanan_posyandu',
		reportName: 'Rekap Bulanan Posyandu',
		description: 'Rekap bulanan untuk dinas kesehatan kabupaten/kota',
		period: 'monthly',
		fields: [
			{ reportField: 'A1', targetKey: 'balita_ditimbang', targetLabel: 'Jumlah Balita Ditimbang', sourceProgramCode: 'posyandu', sourceFieldKeys: ['balita_ditimbang'], operation: 'sum' },
			{ reportField: 'A2', targetKey: 'balita_naik_bb', targetLabel: 'Jumlah Balita Naik BB', sourceProgramCode: 'posyandu', sourceFieldKeys: ['balita_naik_bb'], operation: 'sum' },
			{ reportField: 'A3', targetKey: 'ibu_hamil_periksa', targetLabel: 'Jumlah Ibu Hamil Diperiksa', sourceProgramCode: 'posyandu', sourceFieldKeys: ['ibu_hamil_periksa'], operation: 'sum' },
			{ reportField: 'KODE', targetKey: 'kode_puskesmas', targetLabel: 'Kode Puskesmas', sourceProgramCode: 'posyandu', sourceFieldKeys: [], operation: 'constant', constantValue: 1 }
		]
	},
	{
		name: 'laporan_sitb_harian',
		reportName: 'Laporan SITB Harian',
		description: 'Format harian untuk unggah ke SITB',
		period: 'daily',
		fields: [
			{ reportField: 'B1', targetKey: 'terduga_tb', targetLabel: 'Terduga TB', sourceProgramCode: 'tb', sourceFieldKeys: ['terduga_tb'], operation: 'sum' },
			{ reportField: 'B2', targetKey: 'kasus_tb_baru', targetLabel: 'Kasus TB Baru', sourceProgramCode: 'tb', sourceFieldKeys: ['kasus_tb_baru'], operation: 'sum' },
			{ reportField: 'B3', targetKey: 'pengobatan_selesai', targetLabel: 'Pengobatan Selesai', sourceProgramCode: 'tb', sourceFieldKeys: ['pengobatan_selesai'], operation: 'sum' }
		]
	},
	{
		name: 'laporan_siha_bulanan',
		reportName: 'Laporan SIHA Bulanan',
		description: 'Format bulanan untuk unggah ke SIHA',
		period: 'monthly',
		fields: [
			{ reportField: 'C1', targetKey: 'skrining_hiv', targetLabel: 'Jumlah Skrining HIV', sourceProgramCode: 'hiv', sourceFieldKeys: ['skrining_hiv'], operation: 'sum' },
			{ reportField: 'C2', targetKey: 'kasus_reaktif', targetLabel: 'Jumlah Kasus Reaktif', sourceProgramCode: 'hiv', sourceFieldKeys: ['kasus_reaktif'], operation: 'sum' }
		]
	}
];

export function seedDemoData(): void {
	for (const program of demoPrograms) {
		if (!getProgramByCode(program.code)) {
			createProgram(program);
		}
	}

	for (const member of demoStaff) {
		if (!getStaffByUsername(member.username)) {
			createStaff({
				username: member.username,
				name: member.name,
				role: member.role,
				passwordHash: hashPassword(member.password)
			});
		}
	}

	for (const mapping of demoReportMappings) {
		createReportMapping({
			name: mapping.name,
			description: mapping.description,
			period: mapping.period,
			fields: mapping.fields.map((field) => ({
				reportField: field.reportField,
				targetKey: field.targetKey,
				targetLabel: field.targetLabel,
				sourceProgramId: getProgramByCode(field.sourceProgramCode)?.id ?? '',
				sourceFieldKeys: field.sourceFieldKeys,
				operation: field.operation,
				constantValue: field.constantValue
			}))
		});
	}

	// upsertEntry's input has no 'verified' field (a fresh or corrected line is
	// always unverified until someone checks it), so verification is applied
	// as a separate step after the line is saved.
	for (const entry of demoEntries) {
		const program = getProgramByCode(entry.programCode);
		const staff = getStaffByUsername(entry.staffUsername);
		if (!program || !staff) continue;
		const saved = upsertEntry({
			programId: program.id,
			date: entry.date,
			counts: entry.counts,
			staffId: staff.id,
			notes: entry.notes
		});
		if (entry.verified) {
			setEntryVerified(saved.id, true);
		}
	}
}
