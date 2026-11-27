<script setup lang="ts">
defineProps<{
  title: string
  description: string
  timer: TimerConfig
}>()
</script>

<template>
  <button
    type="button"
    class="flex w-full flex-col gap-1 rounded-lg border border-default p-4 text-left hover:bg-elevated"
  >
    <span class="truncate font-medium">{{ title }}</span>
    <span
      v-if="description"
      class="line-clamp-3 whitespace-pre-wrap text-sm text-muted"
    >
      {{ compactDescriptionOf(description) }}
    </span>
    <span class="text-sm text-muted">{{ timerSummaryOf(timer) }}</span>
  </button>
</template>
