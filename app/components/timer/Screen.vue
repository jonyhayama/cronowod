<script setup lang="ts">
const props = defineProps<{
  timer: TimerConfig
  display: TimerDisplay
  besideWorkout: boolean
}>()

const color = computed(() => TIMER_PHASE_COLORS[props.display.phase])
const pausing = computed(() => props.display.paused && !props.display.finished)
</script>

<template>
  <section class="flex min-w-0 flex-1 flex-col items-center justify-center gap-[calc(3*var(--tv-h))] px-[calc(3*var(--tv-w))]">
    <p class="text-[length:calc(6*var(--tv-h))] font-semibold uppercase leading-none tracking-widest text-neutral-300">
      {{ timerSummaryWithoutRoundsOf(timer) }}
    </p>
    <p class="min-h-[1em] text-[length:calc(9*var(--tv-h))] font-bold leading-none text-white">
      {{ timerRoundLabelOf(display) }}
    </p>
    <p
      class="font-bold leading-none"
      :class="[
        color,
        besideWorkout ? 'text-[length:min(18.5*var(--tv-w),50*var(--tv-h))]' : 'text-[length:min(31*var(--tv-w),50*var(--tv-h))]',
        { 'animate-pulse': pausing }
      ]"
    >
      <TimerDigits :text="timerDigitsOf(display)" />
    </p>
    <p
      class="min-h-[1em] text-[length:calc(10*var(--tv-h))] font-bold uppercase leading-none"
      :class="color"
    >
      {{ timerPhaseLabelOf(display) }}
    </p>
  </section>
</template>
