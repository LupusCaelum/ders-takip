import { eq } from 'drizzle-orm'
import { sessions, students } from '../../../db/schema'
import { useDb } from '../../../db/client'

export default defineEventHandler(async (event) => {
  const studentId = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const db = useDb()

  const ogrenci = db.select().from(students).where(eq(students.id, studentId)).get()
  if (!ogrenci) throw createError({ statusCode: 404, statusMessage: 'Öğrenci bulunamadı' })

  const konu = String(body.konu || '').trim()
  if (!konu) throw createError({ statusCode: 400, statusMessage: 'Konu zorunlu' })

  const tarih = String(body.tarih || new Date().toISOString().slice(0, 10))

  const result = db.insert(sessions).values({
    student_id: studentId,
    tarih,
    konu,
    odev: body.odev ? String(body.odev) : null,
    sure_dk: body.sure_dk ? Number(body.sure_dk) : null
  }).run()

  return db.select().from(sessions).where(eq(sessions.id, Number(result.lastInsertRowid))).get()
})
