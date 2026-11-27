<script setup lang="ts">
const props = defineProps<{
  day: string
  today: string
  empty: boolean
}>()

const isToday = computed(() => props.day === props.today)
const labelColor = computed(() => {
  if (isToday.value) return 'text-primary'
  return props.empty ? 'text-muted' : 'text-highlighted'
})
</script>

<template>
  <h3
    class="flex items-center gap-2 font-semibold"
    :class="labelColor"
  >
    {{ dayLabelOf(day) }}
    <UBadge
      v-if="isToday"
      label="hoje"
      variant="subtle"
    />
  </h3>
</template>
