import { eq } from 'drizzle-orm'
import { invoices, students } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const db = useDb()

  const fatura = db.select({
    id: invoices.id,
    student_id: invoices.student_id,
    ogrenciAdi: students.ad,
    ogrenciTelefon: students.telefon,
    ogrenciEmail: students.email,
    tarih: invoices.tarih,
    numara: invoices.numara,
    kalemler: invoices.kalemler,
    toplam: invoices.toplam,
    durum: invoices.durum,
    odeme_tarihi: invoices.odeme_tarihi
  }).from(invoices)
    .innerJoin(students, eq(invoices.student_id, students.id))
    .where(eq(invoices.id, id))
    .get()

  if (!fatura) throw createError({ statusCode: 404, statusMessage: 'Fatura bulunamadı' })

  return { ...fatura, kalemler: JSON.parse(fatura.kalemler) }
})
