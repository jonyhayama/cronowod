<script setup lang="ts">
const props = defineProps<{
  actions: ScreenAction[]
  busy: boolean
}>()

const leadInSeconds = defineModel<number>('leadInSeconds', { required: true })

const emit = defineEmits<{
  act: [action: ScreenAction]
}>()

type PrimaryAction = Extract<ScreenAction, 'start' | 'pause' | 'resume'>

const PRIMARY_COLORS = {
  start: 'primary',
  pause: 'warning',
  resume: 'primary'
} as const satisfies Record<PrimaryAction, string>

const isPrimary = (action: ScreenAction): action is PrimaryAction => Object.hasOwn(PRIMARY_COLORS, action)

const primaryAction = computed(() => props.actions.find(isPrimary))
const secondaryActions = computed(() => props.actions.filter(action => !isPrimary(action)))
</script>

<template>
  <div class="flex flex-col gap-3">
    <div
      v-if="primaryAction === 'start'"
      class="flex items-center justify-between gap-2"
    >
      <span class="text-sm text-muted">Contagem antes de começar</span>
      <UFieldGroup>
        <UButton
          v-for="seconds in START_LEAD_IN_SECONDS_OPTIONS"
          :key="seconds"
          :label="`${seconds} s`"
          :variant="leadInSeconds === seconds ? 'solid' : 'outline'"
          color="neutral"
          :aria-pressed="leadInSeconds === seconds"
          @click="leadInSeconds = seconds"
        />
      </UFieldGroup>
    </div>
    <UButton
      v-if="primaryAction"
      :label="SCREEN_ACTION_LABELS[primaryAction]"
      :color="PRIMARY_COLORS[primaryAction]"
      :loading="busy"
      size="xl"
      block
      @click="emit('act', primaryAction)"
    />
    <div class="grid grid-cols-2 gap-2">
      <UButton
        v-for="action in secondaryActions"
        :key="action"
        :label="SCREEN_ACTION_LABELS[action]"
        :disabled="busy"
        color="neutral"
        variant="outline"
        size="lg"
        block
        :class="{ 'col-span-2': secondaryActions.length === 1 }"
        @click="emit('act', action)"
      />
    </div>
  </div>
</template>
