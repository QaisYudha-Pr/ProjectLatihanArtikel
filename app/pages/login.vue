<script setup lang="ts">
import { ref } from 'vue'

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const router = useRouter()

// Jika user sudah login, lempar balik ke homepage
if (user.value) {
  router.push('/')
}

const isRegister = ref(false) // Toggle antara login & register
const isLoading = ref(false)
const errorMessage = ref('')

// Kumpulkan state ke dalam satu object agar kompatibel dengan <UForm>
const state = ref({
  email: '',
  password: '',
  fullName: ''
})

async function handleAuth() {
  if (!state.value.email || !state.value.password) {
    errorMessage.value = 'Email dan password wajib diisi bolo!'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  if (isRegister.value) {
    // PROSES DAFTAR AKUN BARU
    const { data, error } = await supabase.auth.signUp({
      email: state.value.email,
      password: state.value.password,
      options: {
        data: {
          full_name: state.value.fullName
        }
      }
    })

    if (error) {
      errorMessage.value = error.message
    } else {
      alert('Pendaftaran berhasil! Silakan langsung coba login.')
      isRegister.value = false
    }
  } else {
    // PROSES LOGIN
    const { error } = await supabase.auth.signInWithPassword({
      email: state.value.email,
      password: state.value.password
    })

    if (error) {
      errorMessage.value = 'Email atau password salah bolo.'
    } else {
      router.push('/')
    }
  }
  isLoading.value = false
}
</script>

<template>
  <div class="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-950">
    <UCard class="w-full max-w-sm border border-gray-200 dark:border-gray-800 shadow-xl bg-white dark:bg-gray-900 rounded-xl">
      
      <template #header>
        <div class="text-center">
          <h1 class="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            {{ isRegister ? 'Bikin Akun Baru ' : 'Selamat Datang Kembali ' }}
          </h1>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {{ isRegister ? 'Daftar jadi member untuk mulai menulis kata hatimu anjay' : 'Masuk untuk menulis isi hatimu' }}
          </p>
        </div>
      </template>

      <UAlert
        v-if="errorMessage"
        color="red"
        variant="subtle"
        icon="i-lucide-alert-triangle"
        :title="errorMessage"
        class="mb-4 text-xs"
      />

      <UForm :state="state" class="space-y-4" @submit="handleAuth">
        
        <UFormGroup v-if="isRegister" label="Nama Lengkap" name="fullName" class="w-full">
          <UInput 
            v-model="state.fullName" 
            placeholder="Bolo Ganteng" 
            icon="i-lucide-user"
            size="md"
            class="w-full"
          />
        </UFormGroup>

        <UFormGroup label="Alamat Email" name="email" class="w-full">
          <UInput 
            v-model="state.email" 
            type="email" 
            placeholder="kamu@email.com" 
            icon="i-lucide-mail"
            size="md"
            class="w-full"
          />
        </UFormGroup>

        <UFormGroup label="Password" name="password" class="w-full">
          <UInput 
            v-model="state.password" 
            type="password" 
            placeholder="••••••••" 
            icon="i-lucide-lock"
            size="md"
            class="w-full"
          />
        </UFormGroup>

        <UButton 
          type="submit" 
          color="green" 
          :loading="isLoading" 
          block 
          size="md"
          class="mt-6 font-semibold"
        >
          {{ isRegister ? 'Daftar Sekarang' : 'Masuk Sekarang' }}
        </UButton>
      </UForm>

      <template #footer>
        <div class="text-center text-xs">
          <span class="text-gray-500 dark:text-gray-400">
            {{ isRegister ? 'Sudah punya akun?' : 'Belum punya akun bolo?' }}
          </span>
          <button 
            type="button"
            @click="isRegister = !isRegister; errorMessage = ''" 
            class="text-green-500 hover:underline font-semibold ml-1 focus:outline-none"
          >
            {{ isRegister ? 'Login di sini' : 'Daftar gratis' }}
          </button>
        </div>
      </template>

    </UCard>
  </div>
</template>