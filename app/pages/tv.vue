<script setup lang="ts">
import { useFullscreen, useWakeLock } from '@vueuse/core'

definePageMeta({
  colorMode: 'dark',
  access: 'public',
  layout: false
})

const CLOCK_TICK_MS = 50
const SIGN_IN_RETRY_DELAY_MS = 5 * MS_PER_SECOND

const DevControls = import.meta.dev ? defineAsyncComponent(() => import('~/components/timer/DevControls.vue')) : null

const { stage, screen, pairingCode, signInAnonymously } = useTvScreen()
const { signOut } = useAuth()

const timer = shallowRef<TimerConfig | null>(null)
const timerState = shallowRef<TimerState>(resetTimer())
const workoutText = ref('')

watch(() => screen.value?.state, (state) => {
  const shown = screenStateOf(state)
  timer.value = shown.timer
  timerState.value = shown.timerState
  workoutText.value = screenWorkoutTextOf(shown.workout)
}, { immediate: true })

const { nowMs, refresh: refreshNow } = useNowMs(CLOCK_TICK_MS)
watch([timer, timerState], refreshNow, { flush: 'sync' })

const display = computed<TimerDisplay | null>((previous) => {
  if (!timer.value) return null
  const current = timerDisplayOf(timer.value, timerState.value, nowMs.value)
  return previous && sameTimerDisplay(previous, current) ? previous : current
})

const pairingCodeSecondsLeft = computed(() =>
  pairingCode.value ? Math.max(0, Math.ceil((pairingCode.value.replacedAtMs - nowMs.value) / MS_PER_SECOND)) : 0)

const { unlock: unlockAudio, beep } = useBeeper()

watch(display, (current, previous) => {
  const cue = current && previous && timerCueOf(previous, current)
  if (cue) beep(cue)
})

const captchaToken = ref<string | null>(null)
const captcha = useTemplateRef('captcha')
const signInFailed = ref(false)

watch(captchaToken, async (token) => {
  if (!token) return
  captchaToken.value = null
  try {
    await signInAnonymously(token)
    signInFailed.value = false
  } catch {
    signInFailed.value = true
    setTimeout(() => captcha.value?.reset(), SIGN_IN_RETRY_DELAY_MS)
  }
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
    <template v-if="stage === 'paired' && screen">
      <template v-if="timer && display">
        <TimerWorkoutPanel
          v-if="workoutText"
          :text="workoutText"
        />
        <TimerScreen
          :timer="timer"
          :display="display"
          :beside-workout="!!workoutText"
        />
      </template>
      <TvIdleScreen
        v-else
        :name="screen.name"
      />
    </template>
    <TvPairingCode
      v-else-if="stage === 'unpaired' && pairingCode"
      :code="pairingCode.code"
      :seconds-left="pairingCodeSecondsLeft"
    />
    <TvMessage
      v-else-if="stage === 'coach_signed_in'"
      title="Este navegador está conectado com uma conta de coach"
      description="Para usar como TV, saia da conta. O celular continua conectado."
    >
      <UButton
        label="Sair e usar como TV"
        size="xl"
        @click="signOut"
      />
    </TvMessage>
    <TvMessage
      v-else
      title="Conectando…"
      :description="signInFailed ? 'Não conseguimos conectar. Tentando de novo…' : undefined"
    >
      <TurnstileWidget
        v-if="stage === 'signing_in'"
        ref="captcha"
        v-model="captchaToken"
      />
    </TvMessage>
    <TimerStartOverlay
      v-if="!started"
      @start="startTv"
    />
    <component
      :is="DevControls"
      v-if="DevControls && stage === 'paired'"
      v-model:timer="timer"
      v-model:state="timerState"
      v-model:workout-text="workoutText"
    />
  </div>
</template>
