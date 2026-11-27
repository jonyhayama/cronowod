<script setup lang="ts">
const props = defineProps<{
  state: ScreenState
  display: TimerDisplay | null
}>()

const badge = computed(() => screenBadgeOf(props.state.status, props.display))
</script>

<template>
  <section
    v-if="state.timer"
    class="flex flex-col gap-2 rounded-lg border border-default p-4"
  >
    <div aria-live="polite">
      <UBadge
        :label="SCREEN_BADGE_LABELS[badge]"
        :color="SCREEN_BADGE_COLORS[badge]"
        variant="subtle"
      />
    </div>
    <h2
      v-if="state.workout"
      class="text-xl font-bold"
    >
      {{ state.workout.title }}
    </h2>
    <p
      v-if="state.workout?.description"
      class="whitespace-pre-wrap text-sm text-muted"
    >
      {{ state.workout.description }}
    </p>
    <p class="text-muted">
      {{ timerSummaryOf(state.timer) }}
    </p>
  </section>
</template>
