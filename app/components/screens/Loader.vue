<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'

defineProps<{
  busy: boolean
}>()

const emit = defineEmits<{
  load: [timer: TimerConfig, workout: WorkoutRow | null]
}>()

const TIMER_ONLY_TITLE = 'Só cronômetro'

const { gymId } = useMembership().current()
const workoutsApi = useWorkouts()
const toast = useToast()

const workouts = shallowRef<WorkoutRow[]>([])
const loading = ref(true)
const chosen = shallowRef<WorkoutRow | null>()
const timerForm = ref<TimerFormState>(emptyTimerForm())

const sortedWorkouts = computed(() => workouts.value.toSorted((first, second) => first.title.localeCompare(second.title, 'pt-BR')))
const previewWorkout = computed(() => chosen.value ? screenWorkoutOf(chosen.value) : null)
const previewTimer = computed(() => completeTimerOf(timerForm.value))

const timerOfWorkout = (workout: WorkoutRow) => workout.timer as unknown as TimerConfig

const choose = (workout: WorkoutRow | null) => {
  chosen.value = workout
  timerForm.value = workout ? timerFormOf(timerOfWorkout(workout)) : emptyTimerForm()
}

const submit = (event: FormSubmitEvent<TimerFormState>) => emit('load', timerOfForm(event.data), chosen.value ?? null)

onMounted(async () => {
  try {
    workouts.value = await workoutsApi.list(gymId)
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section
    v-if="chosen === undefined"
    class="flex flex-col gap-3"
  >
    <h2 class="text-lg font-semibold">
      O que mostrar na TV?
    </h2>
    <UButton
      :label="TIMER_ONLY_TITLE"
      color="neutral"
      variant="outline"
      size="lg"
      block
      @click="choose(null)"
    />
    <p
      v-if="loading"
      class="text-muted"
    >
      Carregando treinos…
    </p>
    <p
      v-else-if="!sortedWorkouts.length"
      class="text-muted"
    >
      Nenhum treino ainda. Crie um em Treinos ou use só o cronômetro.
    </p>
    <ul
      v-else
      class="flex flex-col gap-2"
    >
      <li
        v-for="workout in sortedWorkouts"
        :key="workout.id"
      >
        <button
          type="button"
          class="flex w-full flex-col gap-1 rounded-lg border border-default p-4 text-left hover:bg-elevated"
          @click="choose(workout)"
        >
          <span class="truncate font-medium">{{ workout.title }}</span>
          <span
            v-if="workout.description"
            class="line-clamp-3 whitespace-pre-wrap text-sm text-muted"
          >
            {{ compactDescriptionOf(workout.description) }}
          </span>
          <span class="text-sm text-muted">{{ timerSummaryOf(timerOfWorkout(workout)) }}</span>
        </button>
      </li>
    </ul>
  </section>
  <UForm
    v-else
    :state="timerForm"
    :validate="timerFormErrorsOf"
    class="flex flex-col gap-4"
    @submit="submit"
  >
    <div class="flex flex-col gap-1">
      <h2 class="truncate text-lg font-semibold">
        {{ chosen?.title ?? TIMER_ONLY_TITLE }}
      </h2>
      <p
        v-if="chosen?.description"
        class="whitespace-pre-wrap text-sm text-muted"
      >
        {{ chosen.description }}
      </p>
    </div>
    <TvPreview
      :workout="previewWorkout"
      :timer="previewTimer"
    />
    <p class="text-sm text-muted">
      Ajuste o timer se precisar. A mudança vale só para esta TV.
    </p>
    <TimerFields v-model="timerForm" />
    <div class="flex gap-2">
      <UButton
        label="Voltar"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="outline"
        size="lg"
        @click="chosen = undefined"
      />
      <UButton
        type="submit"
        label="Carregar na TV"
        :loading="busy"
        size="lg"
        class="grow justify-center"
      />
    </div>
  </UForm>
</template>
