<script setup lang="ts">
import type { NavigationMenuItem, DropdownMenuItem } from '@nuxt/ui'
import { ref, computed, watch } from 'vue'

const route = useRoute()
const router = useRouter()
const isOpen = ref(false)

const supabase = useSupabaseClient()
const user = useSupabaseUser()

// AMBIL DATA PROFILE & ROLE SECARA AMAN
const { data: profiles } = await useAsyncData('header-profile', async () => {
  const uid = user.value?.id
  if (!uid) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', uid)
    .single()

  if (error) return null
  return data
}, { watch: [user] })

// NAVIGASI DINAMIS
const items = computed<NavigationMenuItem[]>(() => {
  const baseMenu: NavigationMenuItem[] = [
    {
      label: 'Beranda',
      to: '/',
      icon: 'i-lucide-home',
      active: route.path === '/'
    },
    {
      label: 'Artikel',
      to: 'artikel',
      icon: 'icomoon-free:book',
      active: route.path === '/daftar-artikel'
    },
    {
      label: 'Tulis Artikel',
      to: '/dashboard/tulis-artikel',
      icon: 'i-lucide-pen-tool',
      active: route.path === '/tulis-artikel'
    }
  ]

  if (profiles.value?.role === 'admin') {
    baseMenu.push({
      label: 'Admin Panel',
      to: '/admin',
      icon: 'i-lucide-layout-dashboard',
      active: route.path.startsWith('/admin')
    })
  }

  return baseMenu
})

// MENU UNTUK DROPDOWN AVATAR (DESKTOP)
const avatarDropdownItems = computed<DropdownMenuItem[]>(() => [
  [
    {
      label: profiles.value?.full_name || 'Bolo Member',
      type: 'label'
    }
  ],
  [
    {
      label: 'Profil Saya',
      icon: 'i-lucide-user',
      to: '/dashboard/profile'
    }
  ],
  [
    {
      label: 'Keluar',
      icon: 'i-lucide-log-out',
      onSelect: handleLogout,
      class: 'text-red-500 dark:text-red-400'
    }
  ]
])

async function handleLogout() {
  await supabase.auth.signOut()
  isOpen.value = false
  router.push('/')
}

watch(() => route.path, () => {
  isOpen.value = false
})
</script>

<template>
  <header
    class="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

      <NuxtLink to="/" class="flex items-center gap-2.5 shrink-0 group">
        <div
          class="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-white font-extrabold text-sm shadow-sm group-hover:scale-105 transition-transform">
          N
        </div>
        <span
          class="font-bold text-xl tracking-tight hidden sm:block bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
          Nguawur
        </span>
      </NuxtLink>

      <div class="hidden lg:flex items-center justify-center flex-1 max-w-md">
        <UNavigationMenu :items="items" variant="link" class="w-full justify-center font-medium" />
      </div>

      <div class="flex items-center gap-3">
        <div class="hidden lg:flex items-center gap-4">
          <UColorModeButton />

          <template v-if="user">
            <UButton to="/dashboard/tulis-artikel" color="success" variant="solid" icon="i-lucide-plus" label="Tulis" size="sm"
              class="font-semibold shadow-sm rounded-lg" />
            <div class="h-5 w-[1px] bg-gray-200 dark:bg-gray-800" />

            <UDropdownMenu :items="avatarDropdownItems" :ui="{ content: 'w-48' }">
              <UAvatar :alt="profiles?.full_name || 'Bolo'" size="sm"
                class="cursor-pointer ring-2 ring-gray-100 dark:ring-gray-800 hover:ring-green-500 dark:hover:ring-green-500 transition-all" />
            </UDropdownMenu>
          </template>

          <template v-else>
            <UButton to="/login" color="success" variant="subtle" label="Masuk / Daftar" size="sm"
              class="font-semibold rounded-lg" />
          </template>
        </div>

        <div class="flex lg:hidden items-center gap-1.5">
          <UColorModeButton />
          <UButton icon="i-lucide-menu" color="neutral" variant="ghost" @click="isOpen = true" />
        </div>
      </div>

    </div>
  </header>

  <USlideover v-model:open="isOpen" title="Menu Navigasi">
    <template #content>
      <div class="p-5 flex flex-col justify-between h-[calc(100vh-60px)] bg-white dark:bg-gray-950">
        <div class="flex flex-col gap-4">
          <UNavigationMenu :items="items" orientation="vertical" class="w-full" />
        </div>

        <div class="flex flex-col gap-3 border-t border-gray-100 dark:border-gray-800 pt-4">

          <template v-if="user">
            <div class="flex items-center gap-3 px-2 pb-3">
              <UAvatar :alt="profiles?.full_name || 'Bolo'" size="sm" class="bg-green-500/10 text-green-500" />
              <div class="flex flex-col min-w-0">
                <span class="text-sm font-semibold text-gray-900 dark:text-white truncate">{{ profiles?.full_name ||
                  'Bolo Member' }}</span>
                <span class="text-xs text-gray-400 dark:text-gray-500 truncate">{{ user?.email }}</span>
              </div>
            </div>
            <UButton color="neutral" variant="subtle" to="/profile" icon="i-lucide-user" label="Profil Saya" block
              size="md" class="rounded-lg" />
            <UButton color="success" variant="solid" to="/dashboard/tulis-artikel" icon="i-lucide-plus" label="Tulis Artikel Baru"
              block size="md" class="rounded-lg font-semibold" />
            <UButton color="error" variant="ghost" icon="i-lucide-log-out" label="Keluar Akun" block size="md"
              class="rounded-lg" @click="handleLogout" />
          </template>

          <template v-else>
            <UButton color="success" variant="solid" to="/login" label="Masuk / Daftar Akun" block size="md"
              class="rounded-lg font-semibold" />
          </template>
        </div>
      </div>
    </template>
  </USlideover>
</template>