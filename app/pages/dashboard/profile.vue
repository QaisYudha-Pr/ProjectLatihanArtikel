<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()

const isModalOpen = ref(false)
const isSaving = ref(false)
const isUploading = ref(false)

const formState = ref({
  full_name: '',
  avatar_url: ''
})

const { data: profile, refresh } = await useAsyncData('profile-page-data', async () => {
  const uid = user.value?.id
  if (!uid) return { info: null, articles: [] }

  const [p, a] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', uid).single(),
    supabase.from('projects').select('*').eq('user_id', uid).order('created_at', { ascending: false })
  ])

  if (p.data) {
    formState.value.full_name = p.data.full_name || ''
    formState.value.avatar_url = p.data.avatar_url || ''
  }

  return { info: p.data, articles: a.data || [] }
}, { watch: [user] })

async function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement
  if (!target.files || target.files.length === 0) return

  const file = target.files[0]
  const uid = user.value?.id
  if (!uid) return

  if (file.size > 2 * 1024 * 1024) {
    alert('Ukuran file terlalu besar bolo, maksimal 2MB!')
    return
  }

  isUploading.value = true

  const fileExt = file.name.split('.').pop()
  const fileName = `${uid}-${Date.now()}.${fileExt}`
  const filePath = `avatars/${fileName}`
  const TARGET_BUCKET = 'bucket-public'

  const { error: uploadError } = await supabase.storage
    .from(TARGET_BUCKET)
    .upload(filePath, file, { upsert: true })

  if (uploadError) {
    alert('Gagal upload gambar: ' + uploadError.message)
    isUploading.value = false
    return
  }

  const { data } = supabase.storage
    .from(TARGET_BUCKET)
    .getPublicUrl(filePath)

  if (data?.publicUrl) {
    formState.value.avatar_url = `${data.publicUrl}?t=${Date.now()}`
  }

  isUploading.value = false
}

async function handleUpdateProfile() {
  const { data: { user: currentUser } } = await supabase.auth.getUser()

  if (!currentUser) {
    alert('Sesi masuk habis atau UUID tidak ditemukan. Silakan login ulang bos!')
    return
  }

  isSaving.value = true

  const { data: updated, error } = await supabase
    .from('profiles')
    .update({
      full_name: formState.value.full_name,
      avatar_url: formState.value.avatar_url,
      updated_at: new Date().toISOString()
    })
    .eq('id', currentUser.id)
    .select()

  isSaving.value = false

  if (error) {
    alert('Gagal mengupdate profil: ' + error.message)
    return
  }

  if (!updated || updated.length === 0) {
    alert('Update tidak match row manapun! Cek RLS policy bolo.')
    return
  }

  // LANGSUNG TIMPA STATE LOKAL — tidak bergantung pada refresh()
  if (profile.value) {
    profile.value.info = updated[0]
  }

  await refreshNuxtData('header-profile')

  isModalOpen.value = false
  alert('Profil sukses diperbarui bos!')
}
</script>

<template>
  <DashboardLayout>
    <div>
      <div class="flex items-center justify-between mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
        <div class="flex items-center gap-4">
          <UIcon name="i-lucide-user" class="w-6 h-6 text-green-500" />
          <h1 class="text-2xl font-bold tracking-tight">Ringkasan Profil</h1>
        </div>
        <UButton icon="i-lucide-edit-3" color="success" variant="subtle" label="Edit Profil" size="sm"
          class="rounded-lg font-semibold" @click="isModalOpen = true" />
      </div>

      <div
        class="flex flex-col sm:flex-row items-center gap-5 p-6 mb-8 bg-gray-50 dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-800">
        <UAvatar :src="profile?.info?.avatar_url || ''" :alt="profile?.info?.full_name || 'Bolo'" size="xl"
          class="w-16 h-16 text-xl bg-green-500/10 text-green-500 font-bold ring-2 ring-gray-200 dark:ring-gray-800" />
        <div class="text-center sm:text-left flex-1">
          <h2 class="text-xl font-bold text-gray-900 dark:text-white">
            {{ profile?.info?.full_name || 'Belum Atur Nama' }}
          </h2>
          <p class="text-sm text-gray-400 mt-0.5">{{ user?.email }}</p>
          <UBadge color="success" variant="subtle" class="mt-2 text-[10px] font-mono tracking-wider uppercase">
            {{ profile?.info?.role || 'MEMBER' }}
          </UBadge>
        </div>
      </div>

      <h2 class="text-lg font-bold mb-4 flex items-center gap-2">
        <UIcon name="i-lucide-book-open" class="text-green-500" /> Artikel Saya ({{ profile?.articles?.length || 0 }})
      </h2>

      <div v-if="profile?.articles?.length" class="grid gap-4 sm:grid-cols-2">
        <UCard v-for="art in profile.articles" :key="art.id"
          class="hover:border-green-500/50 transition-all group shadow-sm">
          <div class="flex flex-col justify-between h-full min-h-[90px]">
            <div>
              <h3 class="font-bold group-hover:text-green-500 transition-colors text-sm sm:text-base">{{ art.title }}
              </h3>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{{ art.description }}</p>
            </div>
            <div class="text-[10px] text-gray-400 mt-3 pt-2 border-t border-gray-100 dark:border-gray-800">
              Dibuat pada: {{ new Date(art.created_at).toLocaleDateString('id-ID') }}
            </div>
          </div>
        </UCard>
      </div>

      <div v-else class="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
        <UIcon name="i-lucide-folder-open" class="w-10 h-10 text-gray-400 mx-auto mb-2 opacity-50" />
        <p class="text-gray-500 text-sm">Belum ada artikel yang kamu buat bolo.</p>
        <UButton to="/dashboard/tulis-artikel" color="success" size="xs" variant="link" class="mt-2" icon="i-lucide-plus">Mulai
          Menulis</UButton>
      </div>
    </div>

    <UModal v-model:open="isModalOpen" title="Perbarui Profil Saya">
      <template #content>
        <div class="p-5">
          <p class="text-xs text-gray-400 mb-4">Silakan ganti nama dan unggah foto profil kamu bos.</p>

          <UForm :state="formState" @submit="handleUpdateProfile" class="space-y-4">

            <UFormField label="Nama Lengkap" name="full_name">
              <UInput v-model="formState.full_name" placeholder="Contoh: Qais Yudha" icon="i-lucide-user" size="md" class="w-full" />
            </UFormField>

            <UFormField label="Foto Profil Baru" name="avatar_url" description="Format JPG/PNG (Maks 2MB)">
              <div class="flex items-center gap-3 mt-1">
                <label
                  class="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-semibold cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                  <UIcon name="i-lucide-upload-cloud" class="w-4 h-4 text-green-500" />
                  <span>{{ isUploading ? 'Mengunggah...' : 'Pilih Gambar' }}</span>
                  <input type="file" accept="image/*" class="hidden" @change="handleFileUpload"
                    :disabled="isUploading" />
                </label>
                <span v-if="isUploading" class="text-xs text-gray-400 animate-pulse">Menyimpan file ke storage...</span>
              </div>
            </UFormField>

            <div v-if="formState.avatar_url"
              class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800">
              <UAvatar :src="formState.avatar_url" size="sm" class="ring-1 ring-green-500" />
              <span class="text-xs text-green-500 truncate font-medium">✓ File gambar siap digunakan!</span>
            </div>

            <div class="flex justify-end gap-2 pt-4 border-t border-gray-100 dark:border-gray-800">
              <UButton variant="ghost" color="neutral" label="Batal" @click="isModalOpen = false" size="sm"
                :disabled="isSaving || isUploading" />
              <UButton type="submit" color="success" label="Simpan Perubahan" :loading="isSaving" :disabled="isUploading"
                size="sm" class="font-semibold shadow-sm" />
            </div>
          </UForm>
        </div>
      </template>
    </UModal>
  </DashboardLayout>
</template>