<script setup lang="ts">
useHead({ title: 'Öğrenciler' })

const { data: ogrenciler, refresh } = await useFetch('/api/ogrenciler')

const kayitAcik = ref(false)
const yeni = reactive({ ad: '', telefon: '', email: '', seviye: '' })
const hata = ref('')

async function kaydet() {
  hata.value = ''
  try {
    await $fetch('/api/ogrenciler', { method: 'POST', body: { ...yeni } })
    yeni.ad = ''
    yeni.telefon = ''
    yeni.email = ''
    yeni.seviye = ''
    kayitAcik.value = false
    await refresh()
  } catch (e) {
    hata.value = (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? 'Kaydedilemedi'
  }
}

const aktifSayisi = computed(() => (ogrenciler.value ?? []).filter(o => o.aktif).length)
</script>

<template>
  <div class="space-y-6">
    <div class="sayfa-baslik">
      <div>
        <h1>Öğrenciler</h1>
        <p>{{ ogrenciler?.length ?? 0 }} kayıtlı · {{ aktifSayisi }} aktif</p>
      </div>
      <UButton icon="i-lucide-plus" @click="kayitAcik = true">Yeni Öğrenci</UButton>
    </div>

    <UModal v-model:open="kayitAcik">
      <UCard>
        <template #header>
          <h2 class="font-semibold text-slate-900 dark:text-white">Yeni Öğrenci</h2>
        </template>
        <UForm :state="yeni" class="space-y-4" @submit="kaydet">
          <UFormField label="Ad Soyad" required>
            <UInput v-model="yeni.ad" placeholder="Örn. Ayşe Yılmaz" />
          </UFormField>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Telefon">
              <UInput v-model="yeni.telefon" placeholder="05xx xxx xx xx" />
            </UFormField>
            <UFormField label="E-posta">
              <UInput v-model="yeni.email" type="email" />
            </UFormField>
          </div>
          <UFormField label="Seviye">
            <UInput v-model="yeni.seviye" placeholder="Örn. A2" />
          </UFormField>
          <p v-if="hata" class="text-sm text-red-500">{{ hata }}</p>
          <div class="flex justify-end gap-2 pt-1">
            <UButton color="gray" variant="ghost" @click="kayitAcik = false">Vazgeç</UButton>
            <UButton type="submit">Kaydet</UButton>
          </div>
        </UForm>
      </UCard>
    </UModal>

    <UCard>
      <table v-if="ogrenciler?.length" class="tablo w-full text-sm">
        <thead>
          <tr>
            <th class="w-12"/>
            <th>Öğrenci</th>
            <th>Seviye</th>
            <th>İletişim</th>
            <th>Durum</th>
            <th class="text-right"/>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in ogrenciler" :key="o.id">
            <td>
              <span class="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-sm font-bold text-white">
                {{ o.ad.slice(0, 1) }}
              </span>
            </td>
            <td>
              <NuxtLink :to="`/ogrenciler/${o.id}`" class="font-semibold text-slate-900 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400">
                {{ o.ad }}
              </NuxtLink>
            </td>
            <td>
              <UBadge v-if="o.seviye" color="sky" variant="soft" :label="o.seviye" />
              <span v-else class="text-slate-400 dark:text-slate-600">—</span>
            </td>
            <td>
              <div v-if="o.telefon || o.email" class="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <UIcon v-if="o.telefon" name="i-lucide-phone" class="h-3.5 w-3.5 text-slate-400" />
                <span class="truncate">{{ o.telefon || o.email }}</span>
              </div>
              <span v-else class="text-slate-400 dark:text-slate-600">—</span>
            </td>
            <td>
              <UBadge :color="o.aktif ? 'success' : 'gray'" variant="soft">
                {{ o.aktif ? 'Aktif' : 'Pasif' }}
              </UBadge>
            </td>
            <td class="text-right">
              <UButton
                size="sm"
                variant="ghost"
                color="gray"
                icon="i-lucide-arrow-right"
                :to="`/ogrenciler/${o.id}`"
              />
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="flex flex-col items-center py-14 text-center">
        <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-400">
          <UIcon name="i-lucide-user-plus" class="h-7 w-7" />
        </span>
        <p class="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">Henüz öğrenci yok</p>
        <p class="mt-1 text-xs text-slate-400 dark:text-slate-500">Sağ üstteki butonla ilk öğrencini ekle.</p>
      </div>
    </UCard>
  </div>
</template>
