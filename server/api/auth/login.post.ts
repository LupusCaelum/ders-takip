export default defineEventHandler(async (event) => {
  const { password } = await readBody(event)

  if (password !== useRuntimeConfig().adminPassword) {
    throw createError({ statusCode: 401, statusMessage: 'Yanlış şifre' })
  }

  await setUserSession(event, { user: { ad: 'Umut' } })
  return { loggedIn: true }
})


