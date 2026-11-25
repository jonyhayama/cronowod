<script setup lang="ts">
interface PendingAction {
  action: ScreenAction
  seen: ScreenRow
}

const screenId = String(useRoute().params.id)
const clock = useServerClock()
const toast = useToast()

const showError = (error: unknown) => toast.add({
  title: errorMessageOf(error),
  color: error instanceof AppError && error.code === SCREEN_CHANGED ? 'warning' : 'error'
})

const { screen, reload, write } = useScreenRemote(screenId, () => {
  clock.resync()
  reload().catch(showError)
})

const state = computed(() => screenStateOf(screen.value?.state))
const { display } = useTimerDisplay(() => state.value.timer, state, clock.offsetMs, MS_PER_SECOND)
const actions = computed(() => screenActionsOf(state.value, display.value))

const leadInSeconds = ref(DEFAULT_START_LEAD_IN_SECONDS)
const busy = ref(false)
const pending = shallowRef<PendingAction | null>(null)

const confirmation = computed(() => pending.value && SCREEN_ACTION_CONFIRMATIONS[pending.value.action])

const commandOf = (action: ScreenAction): ScreenCommand => {
  switch (action) {
    case 'start': return startScreen(leadInSeconds.value)
    case 'pause': return pauseScreen
    case 'resume': return resumeScreen
    case 'zero': return zeroScreen
    case 'clear': return clearScreen
  }
}

const send = async (seen: ScreenRow, command: ScreenCommand) => {
  busy.value = true
  try {
    const nowMs = await clock.syncedNowMs()
    await write(seen, command(screenStateOf(seen.state), nowMs))
  } catch (error) {
    showError(error)
  } finally {
    busy.value = false
  }
}

const act = (action: ScreenAction) => {
  const seen = screen.value
  if (!seen) return
  if (needsConfirmation(action, display.value)) pending.value = { action, seen }
  else send(seen, commandOf(action))
}

const confirm = () => {
  if (pending.value) send(pending.value.seen, commandOf(pending.value.action))
}

const load = (timer: TimerConfig, workout: WorkoutRow | null) => {
  if (screen.value) send(screen.value, loadScreen(timer, workout))
}

onMounted(() => reload().catch(showError))
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h1 class="truncate text-2xl font-bold">
        {{ screen?.name ?? 'TV' }}
      </h1>
      <UButton
        label="Telas"
        icon="i-lucide-arrow-left"
        :to="HOME_PATH"
        color="neutral"
        variant="ghost"
      />
    </div>

    <p
      v-if="screen === undefined"
      class="text-muted"
    >
      Carregando…
    </p>
    <p
      v-else-if="!screen"
      class="text-muted"
    >
      TV não encontrada. Ela pode ter sido despareada.
    </p>
    <template v-else>
      <ScreensLiveView
        :state="state"
        :display="display"
      />
      <ScreensControls
        v-if="actions.length"
        v-model:lead-in-seconds="leadInSeconds"
        :actions="actions"
        :busy="busy"
        @act="act"
      />
      <ScreensLoader
        v-else
        :busy="busy"
        @load="load"
      />
      <ScreensWorkoutDescription
        v-if="state.workout"
        :workout="state.workout"
      />
    </template>

    <ConfirmModal
      v-if="confirmation"
      :open="!!confirmation"
      :title="confirmation.title"
      :description="confirmation.description"
      :confirm-label="confirmation.confirmLabel"
      @update:open="pending = null"
      @confirm="confirm"
    />
  </div>
</template>
