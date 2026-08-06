<script setup lang="ts">
useHead({ title: 'Fatura' })

const route = useRoute()
const id = route.params.id as string

const { data, refresh } = await useFetch(`/api/faturalar/${id}`)
const fatura = computed(() => data.value)

async function durumDegistir(durum: 'odendi' | 'bekliyor') {
  await $fetch(`/api/faturalar/${id}`, { method: 'PUT', body: { durum } })
  await refresh()
}
</script>

<template>
  <div v-if="fatura" class="space-y-6">
    <div>
      <NuxtLink to="/faturalar" class="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400">
        <UIcon name="i-lucide-arrow-left" class="h-4 w-4" />
        Faturalar
      </NuxtLink>
    </div>

    <UCard class="overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-600 to-slate-800 text-white shadow-md dark:from-slate-500 dark:to-slate-700">
            <UIcon name="i-lucide-receipt" class="h-6 w-6" />
          </span>
          <div>
            <div class="flex items-center gap-2.5">
              <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{{ fatura.numara }}</h1>
              <UBadge :color="fatura.durum === 'odendi' ? 'success' : 'warning'" variant="soft">
                {{ fatura.durum === 'odendi' ? 'Ödendi' : 'Bekliyor' }}
              </UBadge>
            </div>
            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ tarihFormat(fatura.tarih) }} tarihli</p>
          </div>
        </div>
        <div class="flex gap-2">
          <UButton
            icon="i-lucide-download"
            color="primary"
            :to="`/api/faturalar/${fatura.id}/pdf`"
            target="_blank"
          >
            PDF İndir
          </UButton>
          <UButton
            v-if="fatura.durum === 'bekliyor'"
            icon="i-lucide-check"
            color="success"
            variant="soft"
            @click="durumDegistir('odendi')"
          >
            Ödendi İşaretle
          </UButton>
          <UButton
            v-else
            icon="i-lucide-undo-2"
            color="gray"
            variant="soft"
            @click="durumDegistir('bekliyor')"
          >
            Bekliyora Al
          </UButton>
        </div>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <h2 class="font-semibold text-slate-900 dark:text-white">Kalemler</h2>
      </template>
      <table class="tablo w-full text-sm">
        <thead>
          <tr>
            <th>Açıklama</th>
            <th class="text-right">Adet</th>
            <th class="text-right">Birim Fiyat</th>
            <th class="text-right">Toplam</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="k in fatura.kalemler" :key="k.id">
            <td class="font-medium text-slate-900 dark:text-white">{{ k.aciklama }}</td>
            <td class="text-right text-slate-600 dark:text-slate-300">{{ k.adet }}</td>
            <td class="text-right text-slate-600 dark:text-slate-300">{{ kurusFormat(k.birim_fiyat) }}</td>
            <td class="text-right font-semibold text-slate-900 dark:text-white">{{ kurusFormat(k.toplam) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr class="border-t-2 border-slate-200 dark:border-slate-700">
            <td colspan="3" class="py-3 text-right text-sm font-semibold text-slate-500 dark:text-slate-400">Genel Toplam</td>
            <td class="py-3 text-right text-lg font-bold text-slate-900 dark:text-white">{{ kurusFormat(fatura.toplam) }}</td>
          </tr>
        </tfoot>
      </table>
    </UCard>
  </div>
</template>
