<script setup lang="ts">
type PickerView = 'today' | 'week' | 'unscheduled' | 'benchmarks'

interface Choice {
  workout: LoadableWorkout | null
  timer: TimerConfig | null
}

defineProps<{
  busy: boolean
}>()

const emit = defineEmits<{
  load: [timer: TimerConfig, workout: LoadableWorkout | null]
}>()

const TIMER_ONLY: Choice = { workout: null, timer: null }

const view = ref<PickerView>('today')
const chosen = shallowRef<Choice | null>(null)
const pickerScrollTop = ref(0)

const show = (next: PickerView) => {
  view.value = next
  window.scrollTo({ top: 0 })
}

const choose = (choice: Choice) => {
  pickerScrollTop.value = window.scrollY
  chosen.value = choice
  window.scrollTo({ top: 0 })
}

const chooseWorkout = (workout: WorkoutRow) => choose({ workout, timer: timerOfWorkout(workout) })

const chooseBenchmark = (benchmark: Benchmark) => choose({ workout: benchmarkWorkoutOf(benchmark), timer: benchmark.timer })

const backToPicker = async () => {
  chosen.value = null
  await nextTick()
  window.scrollTo({ top: pickerScrollTop.value })
}

const load = (timer: TimerConfig) => emit('load', timer, chosen.value?.workout ?? null)
</script>

<template>
  <div v-show="!chosen">
    <ScreensPickerToday
      v-show="view === 'today'"
      @choose="chooseWorkout"
      @show-week="show('week')"
      @show-unscheduled="show('unscheduled')"
      @show-benchmarks="show('benchmarks')"
      @choose-timer-only="choose(TIMER_ONLY)"
    />
    <ScreensPickerWeek
      v-if="view === 'week'"
      @choose="chooseWorkout"
      @back="show('today')"
    />
    <ScreensPickerUnscheduled
      v-if="view === 'unscheduled'"
      @choose="chooseWorkout"
      @back="show('today')"
    />
    <section
      v-if="view === 'benchmarks'"
      class="flex flex-col"
    >
      <ScreensPickerHeader
        title="Benchmarks"
        @back="show('today')"
      />
      <BenchmarksPicker @pick="chooseBenchmark" />
    </section>
  </div>
  <ScreensLoadForm
    v-if="chosen"
    :workout="chosen.workout"
    :timer="chosen.timer"
    :busy="busy"
    @load="load"
    @back="backToPicker"
  />
</template>
