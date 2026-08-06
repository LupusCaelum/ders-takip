import { eq, desc } from 'drizzle-orm'
import { students, sessions, invoices } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const db = useDb()

  const ogrenci = db.select().from(students).where(eq(students.id, id)).get()
  if (!ogrenci) throw createError({ statusCode: 404, statusMessage: 'Öğrenci bulunamadı' })

  const oturumlar = db.select().from(sessions).where(eq(sessions.student_id, id)).orderBy(desc(sessions.tarih)).all()
  const faturaListesi = db.select().from(invoices).where(eq(invoices.student_id, id)).orderBy(desc(invoices.tarih)).all()

  return {
    ...ogrenci,
    oturumlar,
    faturalar: faturaListesi.map(f => ({ ...f, kalemler: JSON.parse(f.kalemler) }))
  }
})
