<script setup lang="ts">
const props = defineProps<{
  state: ScreenState
  display: TimerDisplay | null
}>()

const badge = computed(() => screenBadgeOf(props.state.status, props.display))
</script>

<template>
  <section
    class="flex flex-col gap-2 rounded-lg border border-default p-4"
    aria-live="polite"
  >
    <template v-if="state.timer">
      <div>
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
      <p class="text-muted">
        {{ timerSummaryOf(state.timer) }}
      </p>
    </template>
    <template v-else>
      <p class="text-xl font-bold">
        Nada carregado
      </p>
      <p class="text-sm text-muted">
        A TV mostra o nome dela e aguarda um treino.
      </p>
    </template>
  </section>
</template>
