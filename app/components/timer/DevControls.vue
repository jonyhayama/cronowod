<script setup lang="ts">
interface DevSettings {
  type: TimerType
  capSeconds: number
  durationSeconds: number
  rounds: number
  intervalSeconds: number
  workSeconds: number
  restSeconds: number
  leadInSeconds: number
}

type DevField = Exclude<keyof DevSettings, 'type'>

const FIELD_LABELS: Record<DevField, string> = {
  capSeconds: 'Cap (s, 0 = sem cap)',
  durationSeconds: 'Duração (s)',
  rounds: 'Rodadas',
  intervalSeconds: 'Intervalo (s)',
  workSeconds: 'Trabalho (s)',
  restSeconds: 'Descanso (s)',
  leadInSeconds: 'Preparação (s)'
}

const FIELDS_BY_TYPE: Record<TimerType, DevField[]> = {
  for_time: ['capSeconds'],
  amrap: ['durationSeconds'],
  emom: ['rounds', 'intervalSeconds'],
  tabata: ['rounds', 'workSeconds', 'restSeconds'],
  countdown: ['durationSeconds']
}

const FIELDS_ALLOWING_ZERO: DevField[] = ['capSeconds', 'restSeconds', 'leadInSeconds']

const TYPE_OPTIONS = Object.entries(TIMER_TYPE_LABELS) as [TimerType, string][]

const timer = defineModel<TimerConfig | null>('timer', { required: true })
const state = defineModel<TimerState>('state', { required: true })
const workoutText = defineModel<string>('workoutText', { required: true })

const settings = reactive<DevSettings>({
  type: timer.value?.type ?? 'emom',
  capSeconds: 10,
  durationSeconds: 8,
  rounds: 3,
  intervalSeconds: 5,
  workSeconds: 4,
  restSeconds: 3,
  leadInSeconds: 3
})

const expanded = ref(false)

const fields = computed<DevField[]>(() => [...FIELDS_BY_TYPE[settings.type], 'leadInSeconds'])

const timerOf = (devSettings: DevSettings): TimerConfig => {
  switch (devSettings.type) {
    case 'for_time': return devSettings.capSeconds > 0 ? { type: 'for_time', capSeconds: devSettings.capSeconds } : { type: 'for_time' }
    case 'amrap': return { type: 'amrap', durationSeconds: devSettings.durationSeconds }
    case 'emom': return { type: 'emom', rounds: devSettings.rounds, intervalSeconds: devSettings.intervalSeconds }
    case 'tabata': return { type: 'tabata', rounds: devSettings.rounds, workSeconds: devSettings.workSeconds, restSeconds: devSettings.restSeconds }
    case 'countdown': return { type: 'countdown', durationSeconds: devSettings.durationSeconds }
  }
}

watch(() => timerOf(settings), (devTimer) => {
  timer.value = devTimer
  state.value = resetTimer()
})

const start = () => {
  timer.value = timerOf(settings)
  state.value = startTimer(Date.now(), settings.leadInSeconds * MS_PER_SECOND)
}

const pause = () => {
  state.value = pauseTimer(state.value, Date.now())
}

const resume = () => {
  state.value = resumeTimer(state.value, Date.now(), 0)
}

const reset = () => {
  state.value = resetTimer()
}
</script>

<template>
  <aside class="fixed bottom-4 left-4 z-50 w-80 rounded-lg border border-warning/50 bg-neutral-900/95 p-3 text-sm text-white shadow-lg">
    <div class="flex items-center justify-between">
      <span class="font-semibold text-warning">Controles de dev</span>
      <UButton
        :label="expanded ? 'Esconder' : 'Mostrar'"
        color="neutral"
        variant="ghost"
        size="xs"
        @click="expanded = !expanded"
      />
    </div>

    <div
      v-if="expanded"
      class="mt-2 flex flex-col gap-3"
    >
      <p class="text-xs text-neutral-400">
        Prévia só nesta TV: a próxima mudança da tela volta ao estado salvo.
      </p>
      <div class="flex flex-wrap gap-1">
        <UButton
          v-for="[type, label] in TYPE_OPTIONS"
          :key="type"
          :label="label"
          size="xs"
          :variant="settings.type === type ? 'solid' : 'outline'"
          @click="settings.type = type"
        />
      </div>

      <div class="grid grid-cols-2 gap-2">
        <UFormField
          v-for="field in fields"
          :key="field"
          :label="FIELD_LABELS[field]"
        >
          <UInput
            v-model.number="settings[field]"
            type="number"
            :min="FIELDS_ALLOWING_ZERO.includes(field) ? 0 : 1"
            size="xs"
          />
        </UFormField>
      </div>

      <div class="flex gap-1">
        <UButton
          label="Iniciar"
          size="xs"
          @click="start"
        />
        <UButton
          label="Pausar"
          size="xs"
          color="neutral"
          @click="pause"
        />
        <UButton
          label="Retomar"
          size="xs"
          color="neutral"
          @click="resume"
        />
        <UButton
          label="Zerar"
          size="xs"
          color="error"
          variant="soft"
          @click="reset"
        />
      </div>

      <UFormField label="Texto do treino">
        <UTextarea
          v-model="workoutText"
          :rows="3"
          size="xs"
          class="w-full"
        />
      </UFormField>

      <code class="break-all text-xs text-neutral-400">{{ JSON.stringify(state) }}</code>
    </div>
  </aside>
</template>
