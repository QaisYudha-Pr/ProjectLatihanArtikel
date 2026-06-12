<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { ref, watch } from 'vue'
useHead({
  title: 'Web Artikel Bebas',
  link: [
        { rel: 'icon', type: 'image/x-icon/svg', href: '/logo.svg' } // Ganti dengan path file Anda
      ]
})

const route = useRoute()
const isOpen = ref(false)

// 1. Panggil client & user Supabase dengan aman
const supabase = useSupabaseClient()
const user = useSupabaseUser()

// 2. SOLUSI UTAMA: Bungkus pengambilan role pakai useAsyncData
// Ini biar Nuxt instance-nya gak lepas saat SSR (Server Side Rendering)
const { data: profileData } = await useAsyncData('user-profile', async () => {
  if (!user.value) return null
  
  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.value.id)
    .single()
    
  if (error) return null
  return data
}, {
  // Biar datanya otomatis refresh kalau user berubah (login/logout)
  watch: [user] 
})

// 3. Ambil nilai role dari hasil data di atas (default 'member' kalau null)
const userRole = computed(() => profileData.value?.role || 'member')

// 4. Menu navigasi dinamis berdasarkan role
const items = computed<NavigationMenuItem[]>(() => {
  const baseMenu = [
    {
      label: 'Docs',
      to: '/docs/getting-started',
      active: route.path.startsWith('/docs/getting-started')
    },
    {
      label: 'Components',
      to: '/docs/components',
      active: route.path.startsWith('/docs/components')
    }
  ]

  // Cek apakah dia admin, kalau iya tambahin menu kelola
  if (userRole.value === 'admin') {
    baseMenu.push({
      label: '⚙️ Kelola Navigasi',
      to: '/admin/settings'
    })
  }

  return baseMenu
})

watch(() => route.path, () => {
  isOpen.value = false
})
</script>


<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col">
    <HeaderComponent />

    <div class="flex-1">
      <NuxtPage />
    </div>

    <FooterComponent />
  </div>
</template>
