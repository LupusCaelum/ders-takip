import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const students = sqliteTable('students', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ad: text('ad').notNull(),
  telefon: text('telefon'),
  email: text('email'),
  seviye: text('seviye'), // A1, A2, B1, B2, C1
  notlar: text('notlar'),
  aktif: integer('aktif', { mode: 'boolean' }).notNull().default(true)
})

export const sessions = sqliteTable('sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  student_id: integer('student_id').references(() => students.id).notNull(),
  tarih: text('tarih').notNull(),
  konu: text('konu'),
  odev: text('odev'),
  sure_dk: integer('sure_dk')
})

export const invoices = sqliteTable('invoices', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  student_id: integer('student_id').references(() => students.id).notNull(),
  tarih: text('tarih').notNull(),
  numara: text('numara').notNull(),
  kalemler: text('kalemler').notNull().default('[]'),
  toplam: integer('toplam').notNull(),
  durum: text('durum').notNull().default('bekliyor'),
  odeme_tarihi: text('odeme_tarihi')
})
