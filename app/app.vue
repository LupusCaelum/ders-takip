<script setup lang="ts">
useHead({
  titleTemplate: (t) => (t ? `${t} · Ders Takip` : 'Ders Takip')
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
