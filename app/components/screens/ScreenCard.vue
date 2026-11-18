<script setup lang="ts">
const props = defineProps<{
  screen: ScreenRow
  canManage: boolean
}>()

const emit = defineEmits<{
  rename: []
  unpair: []
}>()

const STATUS_COLORS = {
  idle: 'neutral',
  running: 'success',
  paused: 'warning'
} as const satisfies Record<ScreenStatus, string>

const shown = computed(() => screenStateOf(props.screen.state))
const status = computed(() => shown.value.timerState.status)
</script>

<template>
  <li class="flex flex-col gap-3 rounded-lg border border-default p-4 sm:flex-row sm:items-center">
    <div class="min-w-0 grow">
      <p class="truncate font-medium">
        {{ screen.name }}
      </p>
      <p class="flex items-center gap-2 text-sm text-muted">
        <UBadge
          :label="SCREEN_STATUS_LABELS[status]"
          :color="STATUS_COLORS[status]"
          variant="subtle"
        />
        <span
          v-if="shown.timer"
          class="truncate"
        >
          {{ shown.workout?.title ?? TIMER_TYPE_LABELS[shown.timer.type] }}
        </span>
      </p>
    </div>
    <div
      v-if="canManage"
      class="flex flex-wrap items-center gap-2"
    >
      <UButton
        label="Renomear"
        color="neutral"
        variant="outline"
        @click="emit('rename')"
      />
      <UButton
        label="Desparear"
        color="error"
        variant="soft"
        @click="emit('unpair')"
      />
    </div>
  </li>
</template>
