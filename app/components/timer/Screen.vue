<script setup lang="ts">
const props = defineProps<{
  timer: TimerConfig
  display: TimerDisplay
  besideWorkout: boolean
}>()

const PHASE_COLORS: Record<TimerPhase, string> = {
  idle: 'text-neutral-200',
  lead_in: 'text-amber-400',
  work: 'text-green-400',
  rest: 'text-sky-400',
  finished: 'text-red-500'
}

const color = computed(() => PHASE_COLORS[props.display.phase])
const pausing = computed(() => props.display.paused && !props.display.finished)
</script>

<template>
  <section class="flex min-w-0 flex-1 flex-col items-center justify-center gap-[3vh] px-[3vw]">
    <p class="text-[6vh] font-semibold uppercase leading-none tracking-widest text-neutral-400">
      {{ TIMER_TYPE_LABELS[timer.type] }}
    </p>
    <p class="min-h-[1em] text-[9vh] font-bold leading-none text-white">
      {{ timerRoundLabelOf(display) }}
    </p>
    <p
      class="font-bold leading-none tabular-nums"
      :class="[
        color,
        besideWorkout ? 'text-[length:min(18.5vw,50vh)]' : 'text-[length:min(31vw,50vh)]',
        { 'animate-pulse': pausing }
      ]"
    >
      {{ timerDigitsOf(display) }}
    </p>
    <p
      class="text-[10vh] font-bold uppercase leading-none"
      :class="color"
    >
      {{ timerPhaseLabelOf(display) }}
    </p>
  </section>
</template>
