<script setup lang="ts">
import { useFullscreen, useWakeLock } from '@vueuse/core'

definePageMeta({
  colorMode: 'dark',
  access: 'public',
  layout: false
})

const SIGN_IN_RETRY_DELAY_MS = 5 * MS_PER_SECOND

const clock = useServerClock()
const { stage, screen, pairingCode, signInAnonymously } = useTvScreen(clock.resync)
const { signOut } = useAuth()

const screenState = computed(() => screenStateOf(screen.value?.state))

const { nowMs, display } = useTimerDisplay(() => screenState.value.timer, screenState, clock.offsetMs, TV_TIMER_TICK_MS)

const clockTime = computed(() => clockTimeOf(nowMs.value + clock.offsetMs.value))

const pairingCodeSecondsLeft = computed(() =>
  pairingCode.value ? Math.max(0, Math.ceil((pairingCode.value.replacedAtMs - nowMs.value) / MS_PER_SECOND)) : 0)

const { unlock: unlockAudio, beep } = useBeeper()

watch([display, clock.offsetMs], ([current, offsetMs], [previous, previousOffsetMs]) => {
  const clockWentBack = offsetMs < previousOffsetMs
  const cue = !clockWentBack && current && previous && timerCueOf(previous, current)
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
  <TimerStage class="fixed inset-0">
    <template v-if="stage === 'paired' && screen">
      <template v-if="screenState.timer && display">
        <TimerWorkoutPanel
          v-if="screenState.workout"
          :workout="screenState.workout"
          :font-size="screenState.workout.fontSize ?? null"
        />
        <TimerScreen
          :timer="screenState.timer"
          :display="display"
          :panel-width="screenState.workout && panelWidthOf(screenState.workout)"
        />
      </template>
      <TvIdleScreen
        v-else
        :name="screen.name"
        :time="clockTime"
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
  </TimerStage>
</template>
