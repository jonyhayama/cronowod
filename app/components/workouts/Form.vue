<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'

const props = defineProps<{
  initial: WorkoutFormState
  submitLabel: string
  save: (input: WorkoutInput) => Promise<void>
  offersBenchmarks?: boolean
}>()

const form = ref<WorkoutFormState>({ ...props.initial })
const replacingWith = shallowRef<Benchmark | null>(null)

const previewWorkout = computed(() => ({ title: form.value.title, description: form.value.description }))
const previewTimer = computed(() => completeTimerOf(form.value))

const submit = (event: FormSubmitEvent<WorkoutFormState>) => props.save(workoutInputOf(event.data))

const fillFrom = (benchmark: Benchmark) => {
  form.value = withBenchmark(form.value, benchmark)
}

const pickBenchmark = (benchmark: Benchmark) => {
  if (hasTitleOrDescription(form.value)) replacingWith.value = benchmark
  else fillFrom(benchmark)
}
</script>

<template>
  <UForm
    :state="form"
    :validate="workoutFormErrorsOf"
    class="flex flex-col gap-4"
    @submit="submit"
  >
    <BenchmarksPickerButton
      v-if="offersBenchmarks"
      @pick="pickBenchmark"
    />
    <UFormField
      label="Título"
      name="title"
    >
      <UInput
        v-model="form.title"
        autocomplete="off"
        class="w-full"
      />
    </UFormField>
    <UFormField
      label="Data (opcional)"
      name="scheduledOn"
    >
      <UInput
        v-model="form.scheduledOn"
        type="date"
        class="w-full"
        :ui="{ base: 'min-h-8 [&::-webkit-date-and-time-value]:text-start', trailing: 'pe-1' }"
      >
        <template
          v-if="form.scheduledOn"
          #trailing
        >
          <UButton
            color="neutral"
            variant="link"
            size="sm"
            icon="i-lucide-circle-x"
            aria-label="Tirar a data"
            @click="form.scheduledOn = ''"
          />
        </template>
      </UInput>
    </UFormField>
    <UFormField
      label="Descrição"
      name="description"
      help="O texto aparece na TV do jeito que você escrever, com as quebras de linha."
    >
      <UTextarea
        v-model="form.description"
        :rows="8"
        autoresize
        class="w-full"
      />
    </UFormField>
    <WorkoutsPanelSettings
      v-model:font-size="form.fontSize"
      v-model:show-title="form.showTitle"
      v-model:line-height="form.lineHeight"
      v-model:panel-width="form.panelWidth"
      :workout="previewWorkout"
      :timer="previewTimer"
    />
    <TimerFields v-model="form" />
    <UButton
      type="submit"
      :label="submitLabel"
      block
    />
    <ConfirmModal
      v-if="replacingWith"
      :open="!!replacingWith"
      title="Substituir o título e a descrição?"
      :description="`O treino fica com o título, a descrição e o timer de ${replacingWith.name}.`"
      confirm-label="Substituir"
      @update:open="replacingWith = null"
      @confirm="fillFrom(replacingWith)"
    />
  </UForm>
</template>
