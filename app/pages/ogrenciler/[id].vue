<script setup lang="ts">
useHead({ title: 'Öğrenci' })

const route = useRoute()
const id = route.params.id as string

const { data, refresh } = await useFetch(`/api/ogrenciler/${id}`)
const ogrenci = computed(() => data.value)

const dersAcik = ref(false)
const yeniDers = reactive({ konu: '', tarih: bugunTarihi(), sure_dk: null as number | null, odev: '' })
const dersHata = ref('')

async function dersEkle() {
  dersHata.value = ''
  try {
    await $fetch(`/api/ogrenciler/${id}/oturumlar`, { method: 'POST', body: { ...yeniDers } })
    yeniDers.konu = ''
    yeniDers.odev = ''
    yeniDers.sure_dk = null
    dersAcik.value = false
    await refresh()
  } catch (e) {
    dersHata.value = (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? 'Eklenemedi'
  }
}

async function dersSil(oturumId: number) {
  await $fetch(`/api/oturumlar/${oturumId}`, { method: 'DELETE' })
  await refresh()
}

const duzenleAcik = ref(false)
const duzenle = reactive({ ad: '', telefon: '', email: '', seviye: '', notlar: '', aktif: true })

function duzenleBaslat() {
  const o = ogrenci.value
  if (!o) return
  duzenle.ad = o.ad
  duzenle.telefon = o.telefon ?? ''
  duzenle.email = o.email ?? ''
  duzenle.seviye = o.seviye ?? ''
  duzenle.notlar = o.notlar ?? ''
  duzenle.aktif = o.aktif
  duzenleAcik.value = true
}

async function duzenleKaydet() {
  await $fetch(`/api/ogrenciler/${id}`, { method: 'PUT', body: { ...duzenle } })
  duzenleAcik.value = false
  await refresh()
}

async function ogrenciSil() {
  await $fetch(`/api/ogrenciler/${id}`, { method: 'DELETE' })
  await navigateTo('/ogrenciler')
}
</script>

<template>
  <div v-if="ogrenci" class="space-y-6">
    <div>
      <NuxtLink to="/ogrenciler" class="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400">
        <UIcon name="i-lucide-arrow-left" class="h-4 w-4" />
        Öğrenciler
      </NuxtLink>
    </div>

    <UCard class="overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-2xl font-bold text-white shadow-md">
            {{ ogrenci.ad.slice(0, 1) }}
          </span>
          <div>
            <div class="flex items-center gap-2.5">
              <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{{ ogrenci.ad }}</h1>
              <UBadge :color="ogrenci.aktif ? 'success' : 'gray'" variant="soft">
                {{ ogrenci.aktif ? 'Aktif' : 'Pasif' }}
              </UBadge>
            </div>
            <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
              <span v-if="ogrenci.seviye" class="inline-flex items-center gap-1">
                <UIcon name="i-lucide-bar-chart" class="h-4 w-4" />
                Seviye: {{ ogrenci.seviye }}
              </span>
              <span v-if="ogrenci.telefon" class="inline-flex items-center gap-1">
                <UIcon name="i-lucide-phone" class="h-4 w-4" />
                {{ ogrenci.telefon }}
              </span>
              <span v-if="ogrenci.email" class="inline-flex items-center gap-1">
                <UIcon name="i-lucide-mail" class="h-4 w-4" />
                {{ ogrenci.email }}
              </span>
            </div>
          </div>
        </div>
        <div class="flex gap-2">
          <UButton icon="i-lucide-pencil" variant="outline" color="gray" @click="duzenleBaslat">Düzenle</UButton>
          <UButton icon="i-lucide-trash-2" variant="ghost" color="red" @click="ogrenciSil">Sil</UButton>
        </div>
      </div>
    </UCard>

    <UCard v-if="ogrenci.notlar">
      <template #header>
        <h2 class="font-semibold text-slate-900 dark:text-white">Notlar</h2>
      </template>
      <p class="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{{ ogrenci.notlar }}</p>
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="font-semibold text-slate-900 dark:text-white">Dersler</h2>
          <UButton size="sm" icon="i-lucide-plus" @click="dersAcik = true">Ders Ekle</UButton>
        </div>
      </template>

      <table v-if="ogrenci.oturumlar.length" class="tablo w-full text-sm">
        <thead>
          <tr>
            <th>Tarih</th>
            <th>Konu</th>
            <th class="text-right">Süre</th>
            <th>Ödev</th>
            <th class="w-10 text-right"/>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in ogrenci.oturumlar" :key="s.id">
            <td class="whitespace-nowrap text-slate-600 dark:text-slate-300">{{ tarihFormat(s.tarih) }}</td>
            <td class="font-medium text-slate-900 dark:text-white">{{ s.konu }}</td>
            <td class="text-right">
              <UBadge v-if="s.sure_dk" color="gray" variant="soft" :label="`${s.sure_dk} dk`" />
              <span v-else class="text-slate-400 dark:text-slate-600">—</span>
            </td>
            <td class="text-slate-600 dark:text-slate-300">{{ s.odev || '—' }}</td>
            <td class="text-right">
              <UButton size="xs" icon="i-lucide-trash-2" variant="ghost" color="gray" @click="dersSil(s.id)" />
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="flex flex-col items-center py-10 text-center">
        <span class="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
          <UIcon name="i-lucide-book-open" class="h-6 w-6" />
        </span>
        <p class="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">Henüz ders kaydı yok</p>
        <p class="mt-1 text-xs text-slate-400 dark:text-slate-500">"Ders Ekle" ile ilk kaydı oluştur.</p>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="font-semibold text-slate-900 dark:text-white">Faturalar</h2>
          <UButton size="sm" icon="i-lucide-plus" color="primary" :to="`/faturalar/yeni?ogrenci=${id}`">Fatura Kes</UButton>
        </div>
      </template>

      <table v-if="ogrenci.faturalar.length" class="tablo w-full text-sm">
        <thead>
          <tr>
            <th>No</th>
            <th>Tarih</th>
            <th class="text-right">Tutar</th>
            <th>Durum</th>
            <th class="w-10 text-right"/>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in ogrenci.faturalar" :key="f.id">
            <td class="font-mono text-xs text-slate-500 dark:text-slate-400">
              <NuxtLink :to="`/faturalar/${f.id}`" class="hover:text-emerald-600 dark:hover:text-emerald-400">{{ f.numara }}</NuxtLink>
            </td>
            <td class="text-slate-600 dark:text-slate-300">{{ tarihFormat(f.tarih) }}</td>
            <td class="text-right font-semibold text-slate-900 dark:text-white">{{ kurusFormat(f.toplam) }}</td>
            <td>
              <UBadge :color="f.durum === 'odendi' ? 'success' : 'warning'" variant="soft">
                {{ f.durum === 'odendi' ? 'Ödendi' : 'Bekliyor' }}
              </UBadge>
            </td>
            <td class="text-right">
              <UButton size="sm" variant="ghost" color="gray" icon="i-lucide-arrow-right" :to="`/faturalar/${f.id}`" />
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="flex flex-col items-center py-10 text-center">
        <span class="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
          <UIcon name="i-lucide-receipt" class="h-6 w-6" />
        </span>
        <p class="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">Bu öğrenci için fatura yok</p>
        <p class="mt-1 text-xs text-slate-400 dark:text-slate-500">"Fatura Kes" ile başla.</p>
      </div>
    </UCard>

    <UModal v-model:open="dersAcik">
      <UCard>
        <template #header>
          <h2 class="font-semibold text-slate-900 dark:text-white">Ders Ekle</h2>
        </template>
        <UForm :state="yeniDers" class="space-y-4" @submit="dersEkle">
          <UFormField label="Konu" required>
            <UInput v-model="yeniDers.konu" placeholder="Örn. Past Tense — alıştırmalar" />
          </UFormField>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Tarih">
              <UInput v-model="yeniDers.tarih" type="date" />
            </UFormField>
            <UFormField label="Süre (dk)">
              <UInput v-model.number="yeniDers.sure_dk" type="number" min="1" placeholder="Örn. 60" />
            </UFormField>
          </div>
          <UFormField label="Ödev">
            <UInput v-model="yeniDers.odev" placeholder="Örn. Unit 5 sayfa 40" />
          </UFormField>
          <p v-if="dersHata" class="text-sm text-red-500">{{ dersHata }}</p>
          <div class="flex justify-end gap-2 pt-1">
            <UButton color="gray" variant="ghost" @click="dersAcik = false">Vazgeç</UButton>
            <UButton type="submit">Ekle</UButton>
          </div>
        </UForm>
      </UCard>
    </UModal>

    <UModal v-model:open="duzenleAcik">
      <UCard>
        <template #header>
          <h2 class="font-semibold text-slate-900 dark:text-white">Öğrenciyi Düzenle</h2>
        </template>
        <UForm :state="duzenle" class="space-y-4" @submit="duzenleKaydet">
          <UFormField label="Ad Soyad" required>
            <UInput v-model="duzenle.ad" />
          </UFormField>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Telefon">
              <UInput v-model="duzenle.telefon" />
            </UFormField>
            <UFormField label="E-posta">
              <UInput v-model="duzenle.email" />
            </UFormField>
          </div>
          <UFormField label="Seviye">
            <UInput v-model="duzenle.seviye" />
          </UFormField>
          <UFormField label="Notlar">
            <UTextarea v-model="duzenle.notlar" rows="3" />
          </UFormField>
          <UToggle v-model="duzenle.aktif" label="Aktif" />
          <div class="flex justify-end gap-2 pt-1">
            <UButton color="gray" variant="ghost" @click="duzenleAcik = false">Vazgeç</UButton>
            <UButton type="submit">Kaydet</UButton>
          </div>
        </UForm>
      </UCard>
    </UModal>
  </div>
</template>
