<script setup lang="ts">
defineProps<{
  title: string
}>()

const emit = defineEmits<{
  back: []
}>()
</script>

<template>
  <div class="flex items-center justify-between gap-2">
    <h2 class="text-lg font-semibold">
      {{ title }}
    </h2>
    <UButton
      label="Voltar"
      icon="i-lucide-arrow-left"
      color="neutral"
      variant="ghost"
      @click="emit('back')"
    />
  </div>
</template>
