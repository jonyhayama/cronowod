<script setup lang="ts">
const props = defineProps<{
  workout: WorkoutRow
}>()

const summary = computed(() => timerSummaryOf(props.workout.timer as unknown as TimerConfig))
const preview = computed(() => firstLineOf(props.workout.description))
</script>

<template>
  <li>
    <NuxtLink
      :to="workoutPathOf(workout.id)"
      class="flex flex-col gap-1 rounded-lg border border-default p-4 hover:bg-elevated"
    >
      <p class="truncate font-medium">
        {{ workout.title }}
      </p>
      <p class="text-sm text-muted">
        {{ summary }}
      </p>
      <p
        v-if="preview"
        class="truncate text-sm text-toned"
      >
        {{ preview }}
      </p>
    </NuxtLink>
  </li>
</template>
