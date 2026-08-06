import { eq } from 'drizzle-orm'
import { students, sessions, invoices } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const db = useDb()

  db.delete(sessions).where(eq(sessions.student_id, id)).run()
  db.delete(invoices).where(eq(invoices.student_id, id)).run()
  db.delete(students).where(eq(students.id, id)).run()

  return { silindi: true }
})
