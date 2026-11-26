<script setup lang="ts">
defineProps<{
  running: boolean
  disabled: boolean
}>()

defineEmits<{ toggle: [] }>()
</script>

<template>
  <UButton
    :label="running ? 'Parar' : 'Iniciar'"
    :icon="running ? 'i-lucide-square' : 'i-lucide-play'"
    :color="running ? 'neutral' : 'primary'"
    :variant="running ? 'subtle' : 'solid'"
    :disabled="disabled"
    @click="$emit('toggle')"
  />
</template>
