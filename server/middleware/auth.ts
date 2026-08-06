export default defineEventHandler(async (event) => {
  const pathname = getRequestURL(event).pathname
  if (pathname.startsWith('/api/auth') || pathname.startsWith('/api/_auth')) return
  if (pathname.startsWith('/api')) {
    await requireUserSession(event)
  }
})
