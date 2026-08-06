<script setup lang="ts">
useHead({ title: 'Fatura Kes' })

const route = useRoute()
const { data: ogrenciler } = await useFetch('/api/ogrenciler')

const studentId = ref(route.query.ogrenci ? String(route.query.ogrenci) : '')
const tarih = ref(bugunTarihi())

interface Kalem { aciklama: string, adet: number, birim_fiyat: number, toplam: number }
const kalemler = ref<Kalem[]>([{ aciklama: '', adet: 1, birim_fiyat: 0, toplam: 0 }])

function toplaHesapla(k: Kalem) {
  k.toplam = Math.round((k.adet || 0) * (k.birim_fiyat || 0) * 100)
}

function kalemEkle() {
  kalemler.value.push({ aciklama: '', adet: 1, birim_fiyat: 0, toplam: 0 })
}

function kalemSil(index: number) {
  kalemler.value.splice(index, 1)
}

const toplam = computed(() => kalemler.value.reduce((t, k) => t + k.toplam, 0))
const hata = ref('')

async function kes() {
  hata.value = ''
  const gonder = {
    student_id: Number(studentId.value),
    tarih: tarih.value,
    kalemler: kalemler.value.filter(k => k.aciklama.trim())
  }
  try {
    const fatura = await $fetch('/api/faturalar', { method: 'POST', body: gonder })
    await navigateTo(`/faturalar/${fatura.id}`)
  } catch (e) {
    hata.value = (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? 'Kesilemedi'
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <NuxtLink to="/faturalar" class="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400">
        <UIcon name="i-lucide-arrow-left" class="h-4 w-4" />
        Faturalar
      </NuxtLink>
      <div class="sayfa-baslik mt-3">
        <div>
          <h1>Fatura Kes</h1>
          <p>Öğrenciyi seç, kalemleri gir, PDF'i indir</p>
        </div>
      </div>
    </div>

    <UCard>
      <template #header>
        <h2 class="font-semibold text-slate-900 dark:text-white">Fatura Bilgileri</h2>
      </template>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UFormField label="Öğrenci" required>
          <USelect
            v-model="studentId"
            :items="(ogrenciler ?? []).map(o => ({ label: o.ad, value: String(o.id) }))"
            placeholder="Öğrenci seç"
            size="lg"
          />
        </UFormField>
        <UFormField label="Tarih">
          <UInput v-model="tarih" type="date" size="lg" />
        </UFormField>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="font-semibold text-slate-900 dark:text-white">Kalemler</h2>
          <UButton size="sm" icon="i-lucide-plus" variant="outline" color="gray" @click="kalemEkle">Kalem Ekle</UButton>
        </div>
      </template>

      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-slate-200 dark:border-slate-700">
            <th class="pb-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Açıklama</th>
            <th class="w-24 pb-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Adet</th>
            <th class="w-40 pb-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Birim Fiyat (TL)</th>
            <th class="w-32 pb-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Toplam</th>
            <th class="w-8 pb-2"/>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(k, i) in kalemler" :key="i">
            <td class="py-2 pr-2">
              <UInput v-model="k.aciklama" placeholder="Örn. 4 ders paketi" />
            </td>
            <td class="py-2 pr-2">
              <UInput v-model.number="k.adet" type="number" min="1" @update:model-value="toplaHesapla(k)" />
            </td>
            <td class="py-2 pr-2">
              <UInput v-model.number="k.birim_fiyat" type="number" min="0" step="0.01" @update:model-value="toplaHesapla(k)" />
            </td>
            <td class="py-2 text-right font-semibold text-slate-900 dark:text-white">{{ kurusFormat(k.toplam) }}</td>
            <td class="py-2 text-right">
              <UButton size="xs" icon="i-lucide-x" variant="ghost" color="gray" :disabled="kalemler.length === 1" @click="kalemSil(i)" />
            </td>
          </tr>
        </tbody>
      </table>

      <div class="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-700">
        <p v-if="hata" class="text-sm text-red-500">{{ hata }}</p>
        <p v-else class="text-sm text-slate-400 dark:text-slate-500">
          Türkçe karakter destekli PDF otomatik oluşturulur.
        </p>
        <div class="flex items-center gap-4">
          <p class="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {{ kurusFormat(toplam) }}
          </p>
          <UButton size="lg" icon="i-lucide-check" :disabled="!studentId || !kalemler.some(k => k.aciklama.trim())" @click="kes">
            Faturayı Kes
          </UButton>
        </div>
      </div>
    </UCard>
  </div>
</template>
