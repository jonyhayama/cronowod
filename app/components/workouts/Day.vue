<script setup lang="ts">
const props = defineProps<{
  day: string
  today: string
  workouts: WorkoutRow[]
}>()

const label = computed(() => dayLabelOf(props.day))
const isToday = computed(() => props.day === props.today)
const labelColor = computed(() => {
  if (isToday.value) return 'text-primary'
  return props.workouts.length ? 'text-highlighted' : 'text-muted'
})
</script>

<template>
  <section class="flex flex-col gap-2 py-2">
    <div class="flex items-center justify-between gap-2">
      <h3
        class="flex items-center gap-2 font-semibold"
        :class="labelColor"
      >
        {{ label }}
        <UBadge
          v-if="isToday"
          label="hoje"
          variant="subtle"
        />
      </h3>
      <UButton
        label="Adicionar"
        icon="i-lucide-plus"
        color="neutral"
        variant="ghost"
        size="sm"
        :to="newWorkoutPathOn(day)"
        :aria-label="`Adicionar treino em ${label}`"
      />
    </div>
    <ul
      v-if="workouts.length"
      class="flex flex-col gap-2"
    >
      <WorkoutsCard
        v-for="workout in workouts"
        :key="workout.id"
        :workout="workout"
      />
    </ul>
  </section>
</template>
