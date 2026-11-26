<script setup lang="ts">
const text = defineModel<string>({ required: true })

const { labelId, color, disabled, ariaAttrs, emitFormBlur, emitFormChange, emitFormFocus, emitFormInput } = useFormField(undefined, { bind: false })

const root = useTemplateRef<HTMLElement>('root')

const parts = computed(() => durationPartsOf(text.value))

const choose = async (changed: Partial<DurationParts>) => {
  text.value = durationTextOfParts({ ...parts.value, ...changed })
  // UForm validates its state prop, which holds the new form only once the parent has re-rendered
  await nextTick()
  emitFormChange()
  emitFormInput()
}

const leave = (event: FocusEvent) => {
  if (!root.value?.contains(event.relatedTarget as Node | null)) emitFormBlur()
}
</script>

<template>
  <div
    ref="root"
    role="group"
    :aria-labelledby="labelId"
    class="relative flex w-full justify-center gap-1 rounded-md bg-default ring ring-inset"
    :class="[color === 'error' ? 'ring-error' : 'ring-accented', disabled && 'pointer-events-none opacity-75']"
    @focusin="emitFormFocus"
    @focusout="leave"
  >
    <div class="pointer-events-none absolute inset-x-1.5 top-1/2 h-7 -translate-y-1/2 rounded-md bg-elevated" />
    <TimerWheelColumn
      :column="MINUTES_COLUMN"
      :value="parts.minutes"
      :disabled="disabled"
      v-bind="ariaAttrs"
      @choose="minutes => choose({ minutes })"
    />
    <span
      class="relative self-center text-lg font-semibold text-muted"
      aria-hidden="true"
    >:</span>
    <TimerWheelColumn
      :column="SECONDS_COLUMN"
      :value="parts.seconds"
      :disabled="disabled"
      v-bind="ariaAttrs"
      @choose="seconds => choose({ seconds })"
    />
  </div>
</template>
