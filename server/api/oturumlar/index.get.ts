import { eq, desc } from 'drizzle-orm'
import { sessions, students } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(() => {
  const db = useDb()
  return db.select({
    id: sessions.id,
    student_id: sessions.student_id,
    ogrenciAdi: students.ad,
    tarih: sessions.tarih,
    konu: sessions.konu,
    odev: sessions.odev,
    sure_dk: sessions.sure_dk
  }).from(sessions)
    .innerJoin(students, eq(sessions.student_id, students.id))
    .orderBy(desc(sessions.tarih))
    .all()
})
