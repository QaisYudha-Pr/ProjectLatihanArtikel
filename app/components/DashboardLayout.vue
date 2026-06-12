<script setup lang="ts">
const supabase = useSupabaseClient()
const user = useSupabaseUser()
const route = useRoute()
const router = useRouter()

// Ambil data profile untuk nampilin nama di sidebar
const { data: profile } = await useAsyncData('dashboard-sidebar-profile', async () => {
  if (!user.value) return null
  const { data } = await supabase.from('profiles').select('role, full_name').eq('id', user.value.id).single()
  return data
}, { watch: [user] })

// Menu Navigasi khusus Dashboard Sidebar
const sidebarItems = computed(() => {
  const links = [
    { label: 'Ringkasan Profil', to: '/dashboard/profile', icon: 'i-lucide-user' },
    { label: 'Tulis Artikel Baru', to: '/dashboard/tulis-artikel', icon: 'i-lucide-pen-tool' }
  ]
  
  if (profile.value?.role === 'admin') {
    links.push({ label: 'Admin Panel', to: '/admin', icon: 'i-lucide-layout-dashboard' })
  }
  return links
})

async function handleLogout() {
  await supabase.auth.signOut()
  router.push('/')
}
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
      
      <aside class="hidden lg:block lg:col-span-1">
        <div class="sticky top-24 space-y-6">
          <div class="p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center gap-3">
            <UAvatar :alt="profile?.full_name || 'B'" size="sm" class="bg-green-500/10 text-green-500 font-bold" />
            <div class="min-w-0">
              <p class="text-sm font-bold truncate text-gray-900 dark:text-white">{{ profile?.full_name || 'Bolo Member' }}</p>
              <span class="text-[10px] text-gray-400 font-mono">{{ profile?.role?.toUpperCase() || 'MEMBER' }}</span>
            </div>
          </div>

          <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-3 shadow-sm">
            <UNavigationMenu :items="sidebarItems" orientation="vertical" class="w-full" />
            
            <div class="h-[1px] bg-gray-100 dark:bg-gray-800 my-3" />
            
            <UButton 
              color="red" 
              variant="ghost" 
              icon="i-lucide-log-out" 
              label="Keluar Akun" 
              block 
              size="sm" 
              class="justify-start rounded-lg"
              @click="handleLogout" 
            />
          </div>
        </div>
      </aside>

      <div class="block lg:hidden w-full overflow-x-auto pb-2 border-b border-gray-200 dark:border-gray-800">
        <div class="flex gap-2 whitespace-nowrap">
          <UButton 
            v-for="item in sidebarItems" 
            :key="item.to"
            :to="item.to"
            :color="route.path === item.to ? 'green' : 'neutral'"
            :variant="route.path === item.to ? 'solid' : 'ghost'"
            :icon="item.icon"
            size="sm"
            class="rounded-full"
          >
            {{ item.label }}
          </UButton>
        </div>
      </div>

      <main class="col-span-1 lg:col-span-3">
        <div class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8 shadow-sm min-h-[500px]">
          <slot />
        </div>
      </main>

    </div>
  </div>
</template>