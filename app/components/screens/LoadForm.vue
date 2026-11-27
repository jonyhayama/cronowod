<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'

const props = defineProps<{
  workout: LoadableWorkout | null
  timer: TimerConfig | null
  busy: boolean
}>()

const emit = defineEmits<{
  load: [timer: TimerConfig]
  back: []
}>()

const timerForm = ref<TimerFormState>(props.timer ? timerFormOf(props.timer) : emptyTimerForm())
const adjustingTimer = ref(!props.workout)

const previewWorkout = computed(() => props.workout ? screenWorkoutOf(props.workout) : null)
const previewTimer = computed(() => completeTimerOf(timerForm.value))
const titleHiddenOnTv = computed(() => !!previewWorkout.value && !showsTitle(previewWorkout.value))

const submit = (event: FormSubmitEvent<TimerFormState>) => emit('load', timerOfForm(event.data))
</script>

<template>
  <UForm
    :state="timerForm"
    :validate="timerFormErrorsOf"
    class="flex flex-col gap-4"
    @submit="submit"
    @error="adjustingTimer = true"
  >
    <h2
      v-if="titleHiddenOnTv"
      class="truncate text-lg font-semibold"
    >
      {{ workout?.title }}
    </h2>
    <TvPreview
      :workout="previewWorkout"
      :timer="previewTimer"
    />
    <UCollapsible v-model:open="adjustingTimer">
      <UButton
        label="Ajustar o timer"
        icon="i-lucide-timer"
        trailing-icon="i-lucide-chevron-down"
        color="neutral"
        variant="outline"
        block
        class="group"
        :ui="{ trailingIcon: 'transition-transform group-data-[state=open]:rotate-180' }"
      />
      <template #content>
        <div class="flex flex-col gap-4 pt-4">
          <p
            v-if="workout"
            class="text-sm text-muted"
          >
            A mudança vale só para esta TV.
          </p>
          <TimerFields v-model="timerForm" />
        </div>
      </template>
    </UCollapsible>
    <div class="sticky bottom-0 z-10 -mx-4 flex gap-2 border-t border-default bg-default px-4 py-3">
      <UButton
        label="Voltar"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="outline"
        size="lg"
        @click="emit('back')"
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
