<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'

const props = defineProps<{
  initial: WorkoutFormState
  submitLabel: string
  save: (input: WorkoutInput) => Promise<void>
}>()

const TIMER_TYPE_OPTIONS = Object.entries(TIMER_TYPE_LABELS).map(([value, label]) => ({ value, label }))

const form = reactive<WorkoutFormState>({ ...props.initial })

const timerFields = computed(() => timerFieldsOf(form.type) as (keyof typeof TIMER_FIELD_LABELS)[])

watch(() => form.type, (type) => {
  if (type === 'tabata') Object.assign(form, withTabataDefaults(form))
})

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
    <UFormField
      label="Timer"
      name="type"
    >
      <USelect
        v-model="form.type"
        :items="TIMER_TYPE_OPTIONS"
        class="w-full"
      />
    </UFormField>
    <UFormField
      v-for="field in timerFields"
      :key="field"
      :label="TIMER_FIELD_LABELS[field]"
      :name="field"
    >
      <UInput
        v-model="form[field]"
        :inputmode="field === 'rounds' ? 'numeric' : 'text'"
        :placeholder="field === 'rounds' ? '' : '0:00'"
        autocomplete="off"
        class="w-full"
      />
    </UFormField>
    <UButton
      type="submit"
      :label="submitLabel"
      block
    />
  </UForm>
</template>
