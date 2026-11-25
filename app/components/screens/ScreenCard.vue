<script setup lang="ts">
const props = defineProps<{
  screen: ScreenRow
  canManage: boolean
}>()

const emit = defineEmits<{
  rename: []
  unpair: []
}>()

const BADGE_COLORS = {
  idle: 'neutral',
  running: 'success',
  paused: 'warning',
  finished: 'error'
} as const satisfies Record<ScreenBadge, string>

const BADGE_TICK_MS = MS_PER_SECOND

const shown = computed(() => screenStateOf(props.screen.state))
const { nowMs } = useNowMs(BADGE_TICK_MS)
const display = computed(() => shown.value.timer && timerDisplayOf(shown.value.timer, shown.value, nowMs.value))
const badge = computed(() => screenBadgeOf(shown.value.status, display.value))
</script>

<template>
  <li class="flex flex-col gap-3 rounded-lg border border-default p-4 sm:flex-row sm:items-center">
    <NuxtLink
      :to="screenPathOf(screen.id)"
      class="-m-2 flex min-w-0 grow items-center gap-2 rounded-md p-2 hover:bg-elevated"
    >
      <span class="flex min-w-0 grow flex-col gap-1">
        <span class="truncate font-medium">
          {{ screen.name }}
        </span>
        <span class="flex items-center gap-2 text-sm text-muted">
          <UBadge
            :label="SCREEN_BADGE_LABELS[badge]"
            :color="BADGE_COLORS[badge]"
            variant="subtle"
          />
          <span
            v-if="shown.timer"
            class="truncate"
          >
            {{ shown.workout?.title ?? shown.timer.name ?? TIMER_TYPE_LABELS[shown.timer.type] }}
          </span>
        </span>
      </span>
      <UIcon
        name="i-lucide-chevron-right"
        class="size-5 shrink-0 text-muted"
      />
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
