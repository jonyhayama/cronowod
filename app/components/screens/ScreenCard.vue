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
</script>

<template>
  <li class="flex flex-col gap-3 rounded-lg border border-default p-4 sm:flex-row sm:items-center">
    <NuxtLink
      :to="screenPathOf(screen.id)"
      class="-m-2 flex min-w-0 grow flex-col gap-1 rounded-md p-2 hover:bg-elevated"
    >
      <span class="truncate font-medium">
        {{ screen.name }}
      </span>
      <span class="flex items-center gap-2 text-sm text-muted">
        <UBadge
          :label="SCREEN_STATUS_LABELS[shown.status]"
          :color="STATUS_COLORS[shown.status]"
          variant="subtle"
        />
        <span
          v-if="shown.timer"
          class="truncate"
        >
          {{ shown.workout?.title ?? TIMER_TYPE_LABELS[shown.timer.type] }}
        </span>
      </span>
    </NuxtLink>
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
