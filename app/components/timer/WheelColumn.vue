<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  column: WheelColumn
  value: number
  disabled?: boolean
}>()

const emit = defineEmits<{
  choose: [value: number]
}>()

const SETTLE_FALLBACK_MS = 150
const SUPPORTS_SCROLL_END = 'onscrollend' in window

const scroller = useTemplateRef<HTMLElement>('scroller')
const rowList = useTemplateRef<HTMLElement>('rowList')

const values = computed(() => wheelValuesOf(props.column.range))

let echoedValue: number | null = null

const rowHeightOf = (rows: HTMLElement) => rows.getBoundingClientRect().height / values.value.length

const scrollToValue = (value: number, behavior: ScrollBehavior) => {
  if (!scroller.value || !rowList.value) return
  scroller.value.scrollTo({ top: scrollTopOfWheelValue(props.column.range, value, rowHeightOf(rowList.value)), behavior })
}

const valueAtScroll = (scrollTop: number) =>
  rowList.value ? wheelValueAtScroll(props.column.range, scrollTop, rowHeightOf(rowList.value)) : props.value

const choose = (value: number) => {
  if (value === props.value) return
  echoedValue = value
  emit('choose', value)
}

const pick = (value: number, behavior: ScrollBehavior = 'smooth') => {
  choose(value)
  scrollToValue(value, behavior)
}

const drag = useWheelDrag(scroller, scrollTop => pick(valueAtScroll(scrollTop), 'instant'))

const settle = () => {
  if (scroller.value && !drag.isDragging()) choose(valueAtScroll(scroller.value.scrollTop))
}

const settleSoon = useDebounceFn(settle, SETTLE_FALLBACK_MS)

const onScroll = () => {
  if (!SUPPORTS_SCROLL_END) settleSoon()
}

const onKeydown = (event: KeyboardEvent) => {
  const value = props.disabled ? null : wheelValueAfterKey(props.column.range, props.value, event.key)
  if (value === null) return
  event.preventDefault()
  pick(value)
}

watch(() => props.value, (value) => {
  const echoed = value === echoedValue
  echoedValue = null
  if (!echoed) scrollToValue(value, 'instant')
})

onMounted(() => scrollToValue(props.value, 'instant'))
</script>

<template>
  <div class="relative w-16 rounded-md outline-primary/25 has-focus-visible:outline-3 has-focus-visible:ring has-focus-visible:ring-inset has-focus-visible:ring-primary">
    <div
      ref="scroller"
      role="spinbutton"
      :tabindex="disabled ? -1 : 0"
      :aria-label="column.label"
      :aria-valuenow="value"
      :aria-valuemin="column.range.min"
      :aria-valuemax="column.range.max"
      :aria-valuetext="column.valueTextOf(value)"
      :aria-disabled="disabled || undefined"
      v-bind="$attrs"
      class="h-35 cursor-grab snap-y snap-mandatory overflow-y-auto overscroll-contain outline-none select-none mask-y-from-60% active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      @scroll.passive="onScroll"
      @scrollend="settle"
      @keydown="onKeydown"
      @pointerdown="drag.start"
      @click.capture="drag.swallowClickAfterDrag"
    >
      <div class="h-14" />
      <div
        ref="rowList"
        aria-hidden="true"
      >
        <div
          v-for="option in values"
          :key="option"
          class="flex h-7 snap-center items-center justify-end pr-8 text-lg tabular-nums text-highlighted"
          @click="pick(option)"
        >
          {{ column.rowLabelOf(option) }}
        </div>
      </div>
      <div class="h-14" />
    </div>
    <span
      class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted"
      aria-hidden="true"
    >
      {{ column.caption }}
    </span>
  </div>
</template>
