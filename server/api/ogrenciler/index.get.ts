import { asc } from 'drizzle-orm'
import { students } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(() => {
  const db = useDb()
  return db.select().from(students).orderBy(asc(students.ad)).all()
})
