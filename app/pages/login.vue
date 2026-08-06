<script setup lang="ts">
const password = ref('')
const hata = ref('')
const calisiyor = ref(false)

async function girisYap() {
  calisiyor.value = true
  hata.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { password: password.value } })
    await useUserSession().fetch()
    await navigateTo('/')
  } catch (e) {
    hata.value = (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? 'Bir hata meydana geldi.'
  } finally {
    calisiyor.value = false
  }
}
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
    <div aria-hidden="true" class="pointer-events-none absolute inset-0">
      <div class="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-300/30 blur-3xl dark:bg-emerald-500/10" />
      <div class="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-teal-300/30 blur-3xl dark:bg-teal-500/10" />
      <div class="absolute left-1/2 top-1/3 h-48 w-48 -translate-x-1/2 rounded-full bg-sky-200/20 blur-3xl dark:bg-sky-500/10" />
    </div>

    <div class="relative w-full max-w-sm">
      <div class="mb-8 flex flex-col items-center">
        <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
          <UIcon name="i-lucide-graduation-cap" class="h-7 w-7" />
        </span>
        <h1 class="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Ders Takip</h1>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Oturum açarak devam et</p>
      </div>

      <UCard class="shadow-xl shadow-slate-900/5">
        <form @submit.prevent="girisYap">
          <label for="sifre" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Şifre</label>
          <UInput
            id="sifre"
            v-model="password"
            type="password"
            placeholder="••••••••"
            autofocus
            size="lg"
            class="w-full"
            :ui="{ leading: '' }"
          />
          <p v-if="hata" class="mt-2 text-sm text-red-500">{{ hata }}</p>
          <UButton type="submit" block size="lg" class="mt-5" :loading="calisiyor">
            Giriş Yap
          </UButton>
        </form>
      </UCard>

      <p class="mt-6 text-center text-xs text-slate-400 dark:text-slate-600">
        Kişisel kullanım · yalnızca bu bilgisayarda
      </p>
    </div>
  </div>
</template>
