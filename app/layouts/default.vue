<script setup lang="ts">
const { loggedIn } = useUserSession()
const route = useRoute()

const nav = [
  { label: 'Panel', to: '/', icon: 'i-lucide-layout-dashboard' },
  { label: 'Öğrenciler', to: '/ogrenciler', icon: 'i-lucide-users' },
  { label: 'Faturalar', to: '/faturalar', icon: 'i-lucide-receipt-text' }
]

function aktifMi(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

async function cikisYap() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/login')
}
</script>

<template>
  <div class="min-h-screen">
    <header v-if="loggedIn.value" class="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div class="flex items-center gap-8">
          <NuxtLink to="/" class="flex items-center gap-2.5">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
              <UIcon name="i-lucide-graduation-cap" class="h-5 w-5" />
            </span>
            <span class="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Ders Takip</span>
          </NuxtLink>

          <nav class="hidden items-center gap-1 sm:flex">
            <NuxtLink
              v-for="item in nav"
              :key="item.to"
              :to="item.to"
              class="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
              :class="aktifMi(item.to)
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'"
            >
              <UIcon :name="item.icon" class="h-4 w-4" />
              {{ item.label }}
            </NuxtLink>
          </nav>
        </div>

        <div class="flex items-center gap-2">
          <nav class="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-slate-200 bg-white/90 py-2 backdrop-blur sm:hidden dark:border-slate-800 dark:bg-slate-950/90">
            <NuxtLink
              v-for="item in nav"
              :key="item.to"
              :to="item.to"
              class="flex flex-col items-center gap-0.5 rounded-lg px-4 py-1 text-[11px] font-medium"
              :class="aktifMi(item.to)
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400'"
            >
              <UIcon :name="item.icon" class="h-5 w-5" />
              {{ item.label }}
            </NuxtLink>
          </nav>
          <UButton
            size="sm"
            variant="ghost"
            color="gray"
            icon="i-lucide-log-out"
            class="text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
            @click="cikisYap"
          >
            Çıkış
          </UButton>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <NuxtPage />
    </main>

    <footer v-if="loggedIn.value" class="pb-24 pt-16 sm:pb-10">
      <p class="text-center text-xs text-slate-400 dark:text-slate-600">
        Ders Takip · kişisel kullanım · veriler yalnızca bu bilgisayarda saklanır
      </p>
    </footer>
  </div>
</template>
