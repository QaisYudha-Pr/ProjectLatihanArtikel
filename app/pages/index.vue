<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

// 1. Panggil client Supabase & Auth User
const supabase = useSupabaseClient()
const user = useSupabaseUser() // Mengambil data user yang sedang login

// 2. Ambil data proyek/artikel terbaru (Batasi cuma 3 teratas)
const { data: recentProjects } = await useAsyncData('recent-projects', async () => {
  const { data, error } = await supabase
    .from('projects')
    .select('*, profiles(full_name, avatar_url)') // Mengambil data nama & foto penulis jika ada relasi tabel profiles
    .order('created_at', { ascending: false })
    .limit(3)

  if (error) console.error('Gagal memuat artikel:', error)
  return data || []
})

// Fungsi format tanggal agar ramah dibaca
const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}
</script>

<template>
  <div>
    <UPageHero title="Bukan Cuma Coding, Tapi Membangun Solusi Digital"
      description="Halo, saya seorang Full-Stack Developer. Ini adalah ruang digital tempat saya memamerkan proyek terbaru, eksperimen kode, dan wadah berbagi artikel teknologi."
      :links="[
        {
          label: 'Jelajahi Artikel',
          to: '#recent-content',
          trailingIcon: 'i-lucide-arrow-down',
          size: 'xl',
          color: 'green'
        },
        // TOMBOL DINAMIS: Muncul buat tulis artikel kalau user udah login, kalau belum diarahkan ke login
        user ? {
          label: 'Tulis Artikel Baru',
          to: '/dashboard/tulis-artikel',
          icon: 'i-lucide-pen-tool',
          size: 'xl',
          color: 'neutral',
          variant: 'subtle'
        } : {
          label: 'Mulai Menulis (Login)',
          to: '/login',
          icon: 'i-lucide-user-plus',
          size: 'xl',
          color: 'neutral',
          variant: 'subtle'
        }
      ]" />

    <UPageSection id="skills" title="Layanan & Keahlian Utama"
      description="Berikut adalah beberapa pilar utama yang selalu saya terapkan dalam setiap baris kode yang saya rilis."
      :features="[{
        icon: 'i-lucide-rocket',
        title: 'Performa Kilat',
        description: 'Aplikasi dioptimalkan menggunakan SSR/SSG Nuxt agar load-time super cepat di mata user dan Google.'
      }, {
        icon: 'i-lucide-code-2',
        title: 'Clean Code',
        description: 'Ditulis terstruktur menggunakan TypeScript untuk mempermudah maintenance skala panjang.'
      }, {
        icon: 'i-lucide-database',
        title: 'Arsitektur Dinamis',
        description: 'Terintegrasi penuh dengan sistem cloud database modern seperti Supabase untuk manajemen data real-time.'
      }]" />

    <hr class="border-gray-200 dark:border-gray-800 my-4" />

    <UPageSection id="recent-content" title="Recent Articles & Projects"
      description="Beberapa karya digital dan tulisan yang baru-baru ini diselesaikan oleh komunitas langsung dari database.">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <UCard v-for="(project, index) in recentProjects" :key="project.id"
          class="group overflow-hidden transition-all duration-300 hover:shadow-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl flex flex-col h-full"
          :ui="{ body: { padding: 'p-0' }, footer: { padding: 'p-5 pt-0' } }"
          :style="{ animationDelay: `${index * 150}ms` }">
          <div class="relative overflow-hidden aspect-video bg-gray-100 dark:bg-gray-800">
            <img v-if="project.image_url" :src="project.image_url" :alt="project.title"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div v-else class="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-600 text-sm">
              <UIcon name="i-lucide-image" class="w-8 h-8 opacity-50" />
            </div>

            <span
              class="absolute top-3 left-3 bg-green-500/10 text-green-500 text-xs font-semibold px-2.5 py-1 rounded-md backdrop-blur-md">
              {{ project.category || 'Tech' }}
            </span>
          </div>

          <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
              <p class="text-xs text-gray-400 dark:text-gray-500 mb-2 flex items-center gap-1">
                <UIcon name="i-lucide-calendar" class="w-3.5 h-3.5" />
                {{ new Date(project.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric', month: 'short', year:
                'numeric' }) }}
              </p>

              <h3
                class="text-lg font-bold text-gray-900 dark:text-white group-hover:text-green-500 transition-colors line-clamp-2 mb-2">
                {{ project.title }}
              </h3>

              <p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-4">
                {{ project.description }}
              </p>
            </div>

            <div class="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
              <UAvatar :alt="project.author_name || 'User'" size="xs" class="bg-green-500/20 text-green-500" />
              <span class="text-xs font-medium text-gray-700 dark:text-gray-300">{{ project.author_name || 'Anonymous'
                }}</span>
            </div>
          </div>

          <template #footer>
            <UButton :to="`/proyek/${project.slug}`" variant="link" color="green" trailing-icon="i-lucide-arrow-right"
              class="p-0 font-semibold text-sm group/btn">
              Baca Selengkapnya
            </UButton>
          </template>
        </UCard>
      </div>
    </UPageSection>

    <UPageSection>
      <UPageCTA title="Ingin Berbagi Pengetahuan Teknis?"
        description="Gabung bersama komunitas developer kami. Tulis artikelmu, bagikan proyek opensource-mu, dan dapatkan feedback langsung."
        variant="subtle" :links="[user ? {
          label: 'Mulai Menulis Sekarang',
          to: '/dashboard/tulis',
          trailingIcon: 'i-lucide-pen-tool',
          color: 'green'
        } : {
          label: 'Buat Akun / Masuk',
          to: '/login',
          trailingIcon: 'i-lucide-user-check',
          color: 'green'
        }]" />
    </UPageSection>

    <UFooter class="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 mt-20">
      <template #left>
        <p class="text-xs text-gray-500">
          © 2026 Portofolio Bolo. Built using Nuxt UI & Supabase.
        </p>
      </template>

      <template #right>
        <div class="flex gap-4">
          <UButton color="neutral" variant="ghost" to="https://github.com" target="_blank"
            icon="i-simple-icons-github" />
          <UButton color="neutral" variant="ghost" to="https://linkedin.com" target="_blank"
            icon="i-simple-icons-linkedin" />
        </div>
      </template>
    </UFooter>
  </div>
</template>

<style scoped>
#recent-content {
  scroll-behavior: smooth;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.grid>div {
  animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}
</style>