<script setup lang="ts">
import { useFullscreen, useWakeLock } from '@vueuse/core'

definePageMeta({
  colorMode: 'dark',
  access: 'public',
  layout: false
})

const CLOCK_TICK_MS = 50

const SAMPLE_TIMER: TimerConfig = { type: 'emom', rounds: 10, intervalSeconds: 60 }

const SAMPLE_WORKOUT_TEXT = `EMOM 10

Minutos ímpares:
12 wall balls (9/6 kg)

Minutos pares:
10 burpees over the bar`

const DevControls = import.meta.dev ? defineAsyncComponent(() => import('~/components/timer/DevControls.vue')) : null

const timer = ref<TimerConfig>(SAMPLE_TIMER)
const state = ref<TimerState>(resetTimer())
const workoutText = ref(SAMPLE_WORKOUT_TEXT)

const { nowMs, refresh: refreshNow } = useNowMs(CLOCK_TICK_MS)
watch([timer, state], refreshNow, { flush: 'sync' })

const display = computed<TimerDisplay>((previous) => {
  const current = timerDisplayOf(timer.value, state.value, nowMs.value)
  return previous && sameTimerDisplay(previous, current) ? previous : current
})

const { unlock: unlockAudio, beep } = useBeeper()

watch(display, (current, previous) => {
  const cue = timerCueOf(previous, current)
  if (cue) beep(cue)
})

const { request: requestWakeLock } = useWakeLock()
const { enter: enterFullscreen } = useFullscreen()

const started = ref(false)

const startTv = () => {
  started.value = true
  Promise.allSettled([unlockAudio(), requestWakeLock('screen'), enterFullscreen()])
}
</script>

<template>
  <div class="fixed inset-0 flex select-none bg-black text-white">
    <TimerWorkoutPanel
      v-if="workoutText"
      :text="workoutText"
    />
    <TimerScreen
      :timer="timer"
      :display="display"
      :beside-workout="!!workoutText"
    />
    <TimerStartOverlay
      v-if="!started"
      @start="startTv"
    />
    <component
      :is="DevControls"
      v-if="DevControls"
      v-model:timer="timer"
      v-model:state="state"
      v-model:workout-text="workoutText"
    />
  </div>
</template>
