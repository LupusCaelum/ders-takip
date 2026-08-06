<script setup lang="ts">
useHead({ title: 'Faturalar' })

const { data: faturalar, refresh } = await useFetch('/api/faturalar')

const filtre = ref<'hepsi' | 'bekliyor' | 'odendi'>('hepsi')

const filtrelenmis = computed(() => {
  const liste = faturalar.value ?? []
  if (filtre.value === 'hepsi') return liste
  return liste.filter(f => f.durum === filtre.value)
})

const toplam = computed(() => filtrelenmis.value.reduce((t, f) => t + f.toplam, 0))
const bekleyenSayisi = computed(() => (faturalar.value ?? []).filter(f => f.durum === 'bekliyor').length)

async function odendiIsaretle(faturaId: number) {
  await $fetch(`/api/faturalar/${faturaId}`, { method: 'PUT', body: { durum: 'odendi' } })
  await refresh()
}

async function bekliyorIsaretle(faturaId: number) {
  await $fetch(`/api/faturalar/${faturaId}`, { method: 'PUT', body: { durum: 'bekliyor' } })
  await refresh()
}
</script>

<template>
  <div class="space-y-6">
    <div class="sayfa-baslik">
      <div>
        <h1>Faturalar</h1>
        <p>{{ faturalar?.length ?? 0 }} fatura · {{ bekleyenSayisi }} tanesi ödeme bekliyor</p>
      </div>
      <UButton icon="i-lucide-plus" :to="'/faturalar/yeni'">Fatura Kes</UButton>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <USegmented
        v-model="filtre"
        :items="[
          { label: 'Hepsi', value: 'hepsi' },
          { label: 'Bekliyor', value: 'bekliyor' },
          { label: 'Ödendi', value: 'odendi' }
        ]"
      />
      <UBadge color="slate" variant="soft" class="ml-auto">
        Toplam: {{ kurusFormat(toplam) }}
      </UBadge>
    </div>

    <UCard>
      <table v-if="filtrelenmis.length" class="tablo w-full text-sm">
        <thead>
          <tr>
            <th>No</th>
            <th>Öğrenci</th>
            <th>Tarih</th>
            <th class="text-right">Tutar</th>
            <th>Durum</th>
            <th class="w-36 text-right">İşlem</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in filtrelenmis" :key="f.id">
            <td class="font-mono text-xs text-slate-500 dark:text-slate-400">
              <NuxtLink :to="`/faturalar/${f.id}`" class="hover:text-emerald-600 dark:hover:text-emerald-400">{{ f.numara }}</NuxtLink>
            </td>
            <td>
              <NuxtLink :to="`/ogrenciler/${f.student_id}`" class="font-medium text-slate-900 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400">
                {{ f.ogrenciAdi }}
              </NuxtLink>
            </td>
            <td class="text-slate-600 dark:text-slate-300">{{ tarihFormat(f.tarih) }}</td>
            <td class="text-right font-semibold text-slate-900 dark:text-white">{{ kurusFormat(f.toplam) }}</td>
            <td>
              <UBadge :color="f.durum === 'odendi' ? 'success' : 'warning'" variant="soft">
                {{ f.durum === 'odendi' ? 'Ödendi' : 'Bekliyor' }}
              </UBadge>
            </td>
            <td>
              <div class="flex justify-end gap-1">
                <UTooltip text="PDF indir">
                  <UButton
                    size="sm"
                    icon="i-lucide-download"
                    variant="ghost"
                    color="gray"
                    :to="`/api/faturalar/${f.id}/pdf`"
                  />
                </UTooltip>
                <UButton
                  v-if="f.durum === 'bekliyor'"
                  size="sm"
                  icon="i-lucide-check"
                  variant="ghost"
                  color="success"
                  @click="odendiIsaretle(f.id)"
                >
                  Ödendi
                </UButton>
                <UButton
                  v-else
                  size="sm"
                  icon="i-lucide-undo-2"
                  variant="ghost"
                  color="gray"
                  @click="bekliyorIsaretle(f.id)"
                />
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="flex flex-col items-center py-14 text-center">
        <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-400">
          <UIcon name="i-lucide-receipt-text" class="h-7 w-7" />
        </span>
        <p class="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">Bu filtreye uyan fatura yok</p>
        <p class="mt-1 text-xs text-slate-400 dark:text-slate-500">"Fatura Kes" ile yeni fatura oluştur.</p>
      </div>
    </UCard>
  </div>
</template>
