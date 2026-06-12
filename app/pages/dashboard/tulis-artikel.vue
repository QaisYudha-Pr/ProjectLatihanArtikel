<script setup lang="ts">
// Proteksi halaman: Harus login baru bisa akses
definePageMeta({ middleware: 'auth' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const router = useRouter()

const title = ref('')
const description = ref('')
const category = ref('Tech')

const isSubmitting = ref(false)

// IMAGE UPLOAD
const imageFile = ref<File | null>(null)
const imagePreview = ref<string | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    return alert('File harus berupa gambar bolo!')
  }
  if (file.size > 5 * 1024 * 1024) {
    return alert('Ukuran gambar maksimal 5MB bolo!')
  }

  imageFile.value = file
  imagePreview.value = URL.createObjectURL(file)
}

function removeImage() {
  imageFile.value = null
  imagePreview.value = null
  if (fileInputRef.value) fileInputRef.value.value = ''
}

async function handleSubmit() {
  if (!title.value || !description.value) return alert('Isi semua kolom bolo!')

  isSubmitting.value = true
  const slug = title.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

  let imageUrl: string | null = null

  // UPLOAD GAMBAR KE SUPABASE STORAGE
  if (imageFile.value) {
    const fileExt = imageFile.value.name.split('.').pop()
    const fileName = `${user.value?.id}-${Date.now()}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('project-images')
      .upload(filePath, imageFile.value)

    if (uploadError) {
      isSubmitting.value = false
      return alert('Gagal upload gambar: ' + uploadError.message)
    }

    const { data: urlData } = supabase.storage
      .from('project-images')
      .getPublicUrl(filePath)

    imageUrl = urlData.publicUrl
  }

  const { error } = await supabase.from('projects').insert({
    title: title.value,
    slug: slug,
    description: description.value,
    category: category.value,
    image_url: imageUrl,
    user_id: user.value?.id,
    author_name: user.value?.user_metadata?.full_name || user.value?.email
  })

  isSubmitting.value = false

  if (error) {
    alert('Gagal posting: ' + error.message)
  } else {
    alert('Artikel berhasil terbit bolo!')
    router.push('/dashboard/profile') // Kita arahkan ke profile biar user bisa langsung lihat hasilnya
  }
}
</script>

<template>
  <DashboardLayout>
    <div class="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
      <UIcon name="i-lucide-pen-tool" class="w-6 h-6 text-green-500" />
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Buat Artikel Baru</h1>
        <p class="text-xs text-gray-400 mt-0.5">Bagikan project atau tulisanmu ke komunitas Nguawur bolo.</p>
      </div>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-5 max-w-2xl">

      <UFormField label="Gambar Sampul" hint="Maksimal 5MB (JPG/PNG/WEBP)">
        <div
          class="relative flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 transition-colors hover:border-green-500/50"
          :class="imagePreview ? 'aspect-video' : 'h-40'"
        >
          <template v-if="imagePreview">
            <img :src="imagePreview" alt="Preview" class="w-full h-full object-cover rounded-xl">
            <UButton
              icon="i-lucide-x"
              color="red"
              variant="solid"
              size="xs"
              class="absolute top-2 right-2 rounded-full shadow-md"
              @click="removeImage"
            />
          </template>

          <template v-else>
            <label for="image-upload" class="flex flex-col items-center justify-center gap-2 cursor-pointer w-full h-full p-4">
              <UIcon name="i-lucide-image-plus" class="w-7 h-7 text-gray-400" />
              <span class="text-xs text-gray-500 dark:text-gray-400 font-medium">Klik untuk upload gambar</span>
            </label>
          </template>

          <input
            id="image-upload"
            ref="fileInputRef"
            type="file"
            accept="image/*"
            class="hidden"
            @change="onFileChange"
          >
        </div>
      </UFormField>

      <UFormField label="Judul Artikel">
        <UInput v-model="title" placeholder="Contoh: Aku Wingi Dadi Naga rek" size="md" class="w-full" />
      </UFormField>

      <UFormField label="Kategori">
        <USelect v-model="category" :items="['Keluh Kesah', 'Aduhai', 'Bahagia', 'Sedih Rek']" size="md" class="w-full" />
      </UFormField>

      <UFormField label="Isi / Deskripsi Artikel">
        <UTextarea v-model="description" :rows="8" placeholder="Tulis pemikiran atau baris kodemu di sini bolo..." size="md" class="w-full" />
      </UFormField>

      <div class="pt-2">
        <UButton type="submit" color="green" :loading="isSubmitting" size="md" class="font-semibold shadow-sm rounded-lg px-6" icon="i-lucide-send">
          Terbitkan Artikel
        </UButton>
      </div>
    </form>
  </DashboardLayout>
</template>