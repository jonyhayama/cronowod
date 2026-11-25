<script setup lang="ts">
defineProps<{
  name: string
  time: string
}>()
</script>

<template>
  <section class="relative flex flex-1 flex-col items-center justify-center px-[calc(6*var(--tv-w))] text-center">
    <p
      class="font-bold leading-none"
      :class="TIMER_PHASE_COLORS.idle"
      :style="{ fontSize: timerDigitsSizeCssOf(null) }"
    >
      <TimerDigits :text="time" />
    </p>
    <p class="absolute bottom-[calc(4*var(--tv-h))] max-w-full truncate px-[calc(6*var(--tv-w))] text-[length:calc(3.5*var(--tv-h))] font-semibold leading-none text-neutral-500">
      {{ name }}
    </p>
  </section>
</template>
