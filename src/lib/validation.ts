import { z } from 'zod';

const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD');

export const entryCountsSchema = z.record(z.string(), z.coerce.number().int('Harus berupa bilangan bulat').min(0, 'Tidak boleh negatif'));

export const entryFormSchema = z.object({
	programId: z.string().min(1, 'Program wajib dipilih'),
	date: dateStringSchema,
	counts: entryCountsSchema,
	note: z.string().max(500, 'Catatan maksimal 500 karakter').optional()
});

export type EntryFormInput = z.infer<typeof entryFormSchema>;

export const entryCorrectionSchema = entryFormSchema.extend({
	id: z.string().min(1, 'ID entri wajib ada')
});

export type EntryCorrectionInput = z.infer<typeof entryCorrectionSchema>;

export const periodSchema = z
	.object({
		from: dateStringSchema,
		to: dateStringSchema
	})
	.refine((period) => period.from <= period.to, {
		message: 'Tanggal awal harus sebelum atau sama dengan tanggal akhir',
		path: ['to']
	});

export type PeriodInput = z.infer<typeof periodSchema>;

export const loginFormSchema = z.object({
	username: z.string().min(1, 'Nama pengguna wajib diisi'),
	password: z.string().min(1, 'Kata sandi wajib diisi')
});

export type LoginFormInput = z.infer<typeof loginFormSchema>;

export const programFieldSchema = z.object({
	key: z
		.string()
		.min(1, 'Kode indikator wajib diisi')
		.regex(/^[a-z0-9_]+$/, 'Gunakan huruf kecil, angka, dan garis bawah saja'),
	label: z.string().min(1, 'Nama indikator wajib diisi'),
	unit: z.string().max(50).optional()
});

export type ProgramFieldInput = z.infer<typeof programFieldSchema>;

export const programFormSchema = z.object({
	code: z
		.string()
		.min(1, 'Kode program wajib diisi')
		.regex(/^[a-z0-9_]+$/, 'Gunakan huruf kecil, angka, dan garis bawah saja'),
	name: z.string().min(1, 'Nama program wajib diisi'),
	active: z.boolean(),
	fields: z.array(programFieldSchema).min(1, 'Minimal satu indikator diperlukan')
});

export type ProgramFormInput = z.infer<typeof programFormSchema>;

const reportMappingOperationSchema = z.enum(['sum', 'copy']);

export const reportMappingFieldSchema = z
	.object({
		targetKey: z.string().min(1, 'Kode target wajib diisi'),
		label: z.string().min(1, 'Label kolom wajib diisi'),
		sourceProgramId: z.string().min(1, 'Program sumber wajib dipilih'),
		operation: reportMappingOperationSchema,
		fieldKeys: z.array(z.string().min(1)).optional(),
		fieldKey: z.string().min(1).optional()
	})
	.refine((field) => field.operation !== 'sum' || (field.fieldKeys !== undefined && field.fieldKeys.length > 0), {
		message: 'Operasi jumlah memerlukan minimal satu indikator sumber',
		path: ['fieldKeys']
	})
	.refine((field) => field.operation !== 'copy' || !!field.fieldKey, {
		message: 'Operasi salin memerlukan satu indikator sumber',
		path: ['fieldKey']
	});

export type ReportMappingFieldInput = z.infer<typeof reportMappingFieldSchema>;

export const reportMappingFormSchema = z.object({
	name: z.string().min(1, 'Nama format laporan wajib diisi'),
	fields: z.array(reportMappingFieldSchema).min(1, 'Minimal satu baris pemetaan diperlukan')
});

export type ReportMappingFormInput = z.infer<typeof reportMappingFormSchema>;

const roleSchema = z.enum(['admin', 'staff']);

export const staffCreateFormSchema = z.object({
	username: z
		.string()
		.min(3, 'Nama pengguna minimal 3 karakter')
		.regex(/^[a-z0-9._-]+$/, 'Gunakan huruf kecil, angka, titik, garis bawah, atau tanda hubung'),
	name: z.string().min(1, 'Nama lengkap wajib diisi'),
	password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
	role: roleSchema
});

export type StaffCreateFormInput = z.infer<typeof staffCreateFormSchema>;

export const staffUpdateFormSchema = z.object({
	name: z.string().min(1, 'Nama lengkap wajib diisi'),
	password: z.string().min(8, 'Kata sandi minimal 8 karakter').optional(),
	role: roleSchema
});

export type StaffUpdateFormInput = z.infer<typeof staffUpdateFormSchema>;
