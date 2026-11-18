<script setup lang="ts">
defineProps<{
  title: string
  description: string
  confirmLabel: string
}>()

const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{
  confirm: []
}>()

const confirm = () => {
  emit('confirm')
  open.value = false
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title"
    :description="description"
    :ui="{ footer: 'justify-end' }"
  >
    <template #footer>
      <UButton
        label="Cancelar"
        color="neutral"
        variant="outline"
        @click="open = false"
      />
      <UButton
        :label="confirmLabel"
        color="error"
        @click="confirm"
      />
    </template>
  </UModal>
</template>
