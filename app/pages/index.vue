<script setup lang="ts">
const { data: ogrenciler } = await useFetch('/api/ogrenciler')
const { data: oturumlar } = await useFetch('/api/oturumlar')
const { data: faturalar } = await useFetch('/api/faturalar')

const bugun = bugunTarihi()

const aktifOgrenci = computed(() => (ogrenciler.value ?? []).filter(o => o.aktif).length)
const toplamOgrenci = computed(() => (ogrenciler.value ?? []).length)
const bugununDersleri = computed(() => (oturumlar.value ?? []).filter(o => o.tarih === bugun))
const bekleyenFaturalar = computed(() => (faturalar.value ?? []).filter(f => f.durum === 'bekliyor'))
const toplamBekleyen = computed(() => bekleyenFaturalar.value.reduce((t, f) => t + f.toplam, 0))
const odendiFatura = computed(() => (faturalar.value ?? []).filter(f => f.durum === 'odendi').length)
const sonFaturalar = computed(() => (faturalar.value ?? []).slice(0, 5))

const kartlar = computed(() => [
  {
    baslik: 'Aktif Öğrenci',
    deger: String(aktifOgrenci.value),
    alt: `${toplamOgrenci.value} toplam kayıtlı`,
    icon: 'i-lucide-users',
    renk: 'from-emerald-500 to-teal-600',
    arka: 'bg-emerald-50 dark:bg-emerald-950/40'
  },
  {
    baslik: 'Bugünkü Ders',
    deger: String(bugununDersleri.value.length),
    alt: bugununDersleri.value.map(d => d.ogrenciAdi).join(', ') || 'planlı ders yok',
    icon: 'i-lucide-calendar-days',
    renk: 'from-sky-500 to-indigo-600',
    arka: 'bg-sky-50 dark:bg-sky-950/40'
  },
  {
    baslik: 'Bekleyen Fatura',
    deger: kurusFormat(toplamBekleyen.value),
    alt: `${bekleyenFaturalar.value.length} adet · ${odendiFatura.value} ödendi`,
    icon: 'i-lucide-receipt-text',
    renk: 'from-amber-500 to-orange-600',
    arka: 'bg-amber-50 dark:bg-amber-950/40'
  }
])
</script>

<template>
  <div class="space-y-6">
    <div class="sayfa-baslik">
      <div>
        <h1>Panel</h1>
        <p>{{ tarihFormat(bugun) }} · işte bugünkü özetin</p>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <UCard v-for="k in kartlar" :key="k.baslik" class="relative overflow-hidden">
        <div class="flex items-start justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ k.baslik }}</p>
            <p class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{{ k.deger }}</p>
            <p class="mt-1 truncate text-xs text-slate-400 dark:text-slate-500">{{ k.alt }}</p>
          </div>
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm" :class="k.renk">
            <UIcon :name="k.icon" class="h-5 w-5" />
          </span>
        </div>
      </UCard>
    </div>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="font-semibold text-slate-900 dark:text-white">Bugünün Dersleri</h2>
          <NuxtLink to="/ogrenciler" class="text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400">
            Tümü →
          </NuxtLink>
        </div>
      </template>

      <table v-if="bugununDersleri.length" class="tablo w-full text-sm">
        <thead>
          <tr>
            <th class="w-10"/>
            <th>Öğrenci</th>
            <th>Konu</th>
            <th class="text-right">Süre</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in bugununDersleri" :key="d.id">
            <td>
              <span class="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                {{ d.ogrenciAdi.slice(0, 1) }}
              </span>
            </td>
            <td>
              <NuxtLink :to="`/ogrenciler/${d.student_id}`" class="font-medium text-slate-900 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400">
                {{ d.ogrenciAdi }}
              </NuxtLink>
            </td>
            <td class="text-slate-600 dark:text-slate-300">{{ d.konu }}</td>
            <td class="text-right">
              <UBadge v-if="d.sure_dk" color="gray" variant="soft" :label="`${d.sure_dk} dk`" />
              <span v-else class="text-slate-400 dark:text-slate-600">—</span>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="flex flex-col items-center py-10 text-center">
        <span class="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
          <UIcon name="i-lucide-calendar-x" class="h-6 w-6" />
        </span>
        <p class="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">Bugün planlanmış ders yok</p>
        <p class="mt-1 text-xs text-slate-400 dark:text-slate-500">Bir öğrencinin detayından ders ekleyebilirsin.</p>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="font-semibold text-slate-900 dark:text-white">Son Faturalar</h2>
          <NuxtLink to="/faturalar" class="text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400">
            Tümü →
          </NuxtLink>
        </div>
      </template>

      <table v-if="sonFaturalar.length" class="tablo w-full text-sm">
        <thead>
          <tr>
            <th>No</th>
            <th>Öğrenci</th>
            <th>Tarih</th>
            <th class="text-right">Tutar</th>
            <th class="text-right">Durum</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in sonFaturalar" :key="f.id">
            <td class="font-mono text-xs text-slate-500 dark:text-slate-400">
              <NuxtLink :to="`/faturalar/${f.id}`" class="hover:text-emerald-600 dark:hover:text-emerald-400">{{ f.numara }}</NuxtLink>
            </td>
            <td class="text-slate-900 dark:text-white">{{ f.ogrenciAdi }}</td>
            <td class="text-slate-600 dark:text-slate-300">{{ tarihFormat(f.tarih) }}</td>
            <td class="text-right font-semibold text-slate-900 dark:text-white">{{ kurusFormat(f.toplam) }}</td>
            <td class="text-right">
              <UBadge :color="f.durum === 'odendi' ? 'success' : 'warning'" variant="soft">
                {{ f.durum === 'odendi' ? 'Ödendi' : 'Bekliyor' }}
              </UBadge>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="flex flex-col items-center py-10 text-center">
        <span class="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
          <UIcon name="i-lucide-receipt" class="h-6 w-6" />
        </span>
        <p class="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">Henüz fatura yok</p>
        <NuxtLink to="/faturalar/yeni" class="mt-2 text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400">
          İlk faturanı kes →
        </NuxtLink>
      </div>
    </UCard>
  </div>
</template>
