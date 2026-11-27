<script setup lang="ts">
const props = defineProps<{
  weekStart: string
  today: string
}>()

const label = computed(() => weekRangeLabelOf(props.weekStart, props.today))
const isThisWeek = computed(() => props.weekStart === weekStartOf(props.today))
const previousWeekPath = computed(() => workoutsWeekPathFor(addDays(props.weekStart, -DAYS_IN_WEEK)))
const nextWeekPath = computed(() => workoutsWeekPathFor(addDays(props.weekStart, DAYS_IN_WEEK)))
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
      :to="previousWeekPath"
      replace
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
          :to="WORKOUTS_PATH"
          replace
        />
      </div>
    </div>
    <UButton
      icon="i-lucide-chevron-right"
      aria-label="Próxima semana"
      color="neutral"
      variant="outline"
      :to="nextWeekPath"
      replace
    />
  </nav>
</template>
