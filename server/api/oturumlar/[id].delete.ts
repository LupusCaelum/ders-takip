import { eq } from 'drizzle-orm'
import { sessions } from '../../db/schema'
import { useDb } from '../../db/client'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const db = useDb()

  db.delete(sessions).where(eq(sessions.id, id)).run()
  return { silindi: true }
})
