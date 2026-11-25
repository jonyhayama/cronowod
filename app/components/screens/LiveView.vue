<script setup lang="ts">
const props = defineProps<{
  state: ScreenState
  display: TimerDisplay | null
}>()

const color = computed(() => props.display && TIMER_PHASE_COLORS[props.display.phase])
const pausing = computed(() => !!props.display?.paused && !props.display.finished)
</script>

<template>
  <section
    class="flex flex-col items-center gap-2 rounded-lg bg-neutral-950 px-4 py-6 text-center text-white"
    aria-live="polite"
  >
    <template v-if="state.timer && display">
      <p class="text-sm font-semibold uppercase tracking-widest text-neutral-400">
        {{ timerSummaryWithoutRoundsOf(state.timer) }}
        <span v-if="timerRoundLabelOf(display)"> · {{ timerRoundLabelOf(display) }}</span>
      </p>
      <p
        class="text-7xl font-bold leading-none tabular-nums"
        :class="[color, { 'animate-pulse': pausing }]"
      >
        {{ timerDigitsOf(display) }}
      </p>
      <p
        class="min-h-7 text-xl font-bold uppercase"
        :class="color"
      >
        {{ timerPhaseLabelOf(display) }}
      </p>
      <p
        v-if="state.workout"
        class="truncate text-sm text-neutral-300"
      >
        {{ state.workout.title }}
      </p>
    </template>
    <template v-else>
      <p class="text-xl font-bold">
        Nada carregado
      </p>
      <p class="text-sm text-neutral-400">
        A TV mostra o nome dela e aguarda um treino.
      </p>
    </template>
  </section>
</template>
