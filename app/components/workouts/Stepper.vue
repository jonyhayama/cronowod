<script setup lang="ts">
defineProps<{
  label: string
  value: string
  decreaseLabel: string
  increaseLabel: string
  canDecrease: boolean
  canIncrease: boolean
}>()

const emit = defineEmits<{
  step: [steps: number]
}>()

const labelId = useId()
</script>

<template>
  <div
    role="group"
    :aria-labelledby="labelId"
    class="flex flex-col gap-1"
  >
    <span
      :id="labelId"
      class="text-xs font-medium text-muted"
    >
      {{ label }}
    </span>
    <div class="flex items-center gap-1">
      <UButton
        icon="i-lucide-minus"
        :aria-label="decreaseLabel"
        color="neutral"
        variant="outline"
        :disabled="!canDecrease"
        @click="emit('step', -1)"
      />
      <span
        class="min-w-10 text-center text-sm tabular-nums"
        aria-live="polite"
      >
        {{ value }}
      </span>
      <UButton
        icon="i-lucide-plus"
        :aria-label="increaseLabel"
        color="neutral"
        variant="outline"
        :disabled="!canIncrease"
        @click="emit('step', 1)"
      />
      <slot />
    </div>
  </div>
</template>
