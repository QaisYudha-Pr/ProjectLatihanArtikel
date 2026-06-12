// middleware/auth.ts
export default defineNuxtRouteMiddleware((to, from) => {
  const user = useSupabaseUser()

  // Jika user BELUM login dan mencoba akses halaman rahasia (seperti /profile atau /tulis-artikel)
  if (!user.value) {
    // Tendang balik ke halaman login bolo!
    return navigateTo('/login')
  }
})