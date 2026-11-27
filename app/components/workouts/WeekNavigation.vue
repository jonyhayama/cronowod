<script setup lang="ts">
const props = defineProps<{
  today: string
}>()

const weekStart = defineModel<string>('weekStart', { required: true })

const label = computed(() => weekRangeLabelOf(weekStart.value, props.today))
const thisWeekStart = computed(() => weekStartOf(props.today))
const isThisWeek = computed(() => weekStart.value === thisWeekStart.value)

const moveByWeeks = (weeks: number) => {
  weekStart.value = addDays(weekStart.value, weeks * DAYS_IN_WEEK)
}
</script>

<template>
  <nav
    aria-label="Semanas"
    class="flex items-center gap-2"
  >
    <UButton
      icon="i-lucide-chevron-left"
      aria-label="Semana anterior"
      color="neutral"
      variant="outline"
      @click="moveByWeeks(-1)"
    />
    <div class="flex min-w-0 grow flex-col items-center">
      <h2 class="text-lg font-semibold">
        {{ label }}
      </h2>
      <div class="flex h-6 items-center">
        <span
          v-if="isThisWeek"
          class="text-sm text-muted"
        >
          Esta semana
        </span>
        <UButton
          v-else
          label="Voltar para esta semana"
          variant="link"
          size="sm"
          class="p-0"
          @click="weekStart = thisWeekStart"
        />
      </div>
    </div>
    <UButton
      icon="i-lucide-chevron-right"
      aria-label="Próxima semana"
      color="neutral"
      variant="outline"
      @click="moveByWeeks(1)"
    />
  </nav>
</template>
