<script setup lang="ts">
const props = defineProps<{
  state: ScreenState
  display: TimerDisplay | null
}>()

const badge = computed(() => screenBadgeOf(props.state.status, props.display))
</script>

<template>
  <section class="flex flex-col gap-2 rounded-lg border border-default p-4">
    <div aria-live="polite">
      <UBadge
        v-if="state.timer"
        :label="SCREEN_BADGE_LABELS[badge]"
        :color="SCREEN_BADGE_COLORS[badge]"
        variant="subtle"
      />
      <p
        v-else
        class="text-xl font-bold"
      >
        Nada carregado
      </p>
    </div>
    <template v-if="state.timer">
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
    </template>
    <p
      v-else
      class="text-sm text-muted"
    >
      A TV mostra um relógio e aguarda um treino.
    </p>
  </section>
</template>
