<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'

const props = defineProps<{
  initial: WorkoutFormState
  submitLabel: string
  save: (input: WorkoutInput) => Promise<void>
}>()

const form = ref<WorkoutFormState>({ ...props.initial })

const previewWorkout = computed(() => ({ title: form.value.title, description: form.value.description }))
const previewTimer = computed(() => completeTimerOf(form.value))

const submit = (event: FormSubmitEvent<WorkoutFormState>) => props.save(workoutInputOf(event.data))
</script>

<template>
  <UForm
    :state="form"
    :validate="workoutFormErrorsOf"
    class="flex flex-col gap-4"
    @submit="submit"
  >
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
  </UForm>
</template>
