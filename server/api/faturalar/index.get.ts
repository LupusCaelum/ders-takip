import { eq, desc } from 'drizzle-orm'
import { invoices, students } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(() => {
  const db = useDb()
  const liste = db.select({
    id: invoices.id,
    student_id: invoices.student_id,
    ogrenciAdi: students.ad,
    tarih: invoices.tarih,
    numara: invoices.numara,
    kalemler: invoices.kalemler,
    toplam: invoices.toplam,
    durum: invoices.durum,
    odeme_tarihi: invoices.odeme_tarihi
  }).from(invoices)
    .innerJoin(students, eq(invoices.student_id, students.id))
    .orderBy(desc(invoices.tarih))
    .all()

  return liste.map(f => ({ ...f, kalemler: JSON.parse(f.kalemler) }))
})
