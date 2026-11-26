<script setup lang="ts" generic="Form extends TimerFormState">
const form = defineModel<Form>({ required: true })

const TIMER_TYPE_OPTIONS = Object.entries(TIMER_TYPE_LABELS).map(([value, label]) => ({ value, label }))

const fields = computed(() => timerFieldsOf(form.value.type))
const durationFields = computed(() => fields.value.filter(isTimerDurationField))

const changeType = (type: TimerType) => {
  form.value = withTimerDefaults({ ...form.value, type })
}

const changeField = (field: TimerFormField, value: string) => {
  form.value = withTimerField(form.value, field, value)
}
</script>

<template>
  <UFormField
    label="Timer"
    name="type"
  >
    <USelect
      :model-value="form.type"
      :items="TIMER_TYPE_OPTIONS"
      class="w-full"
      @update:model-value="type => changeType(type as TimerType)"
    />
  </UFormField>
  <UFormField
    :label="TIMER_FIELD_LABELS.name"
    name="name"
  >
    <UInput
      :model-value="form.name"
      :placeholder="TIMER_TYPE_LABELS[form.type]"
      autocomplete="off"
      class="w-full"
      @update:model-value="value => changeField('name', String(value))"
    />
  </UFormField>
  <UFormField
    v-if="fields.includes('rounds')"
    :label="TIMER_FIELD_LABELS.rounds"
    name="rounds"
  >
    <UInput
      :model-value="form.rounds"
      inputmode="numeric"
      autocomplete="off"
      class="w-full"
      @update:model-value="value => changeField('rounds', String(value))"
    />
  </UFormField>
  <div class="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-4">
    <UFormField
      v-for="field in durationFields"
      :key="field"
      :label="TIMER_FIELD_LABELS[field]"
      :name="field"
      :hint="timerFieldHintOf(form, field)"
    >
      <TimerDurationWheel
        :model-value="form[field]"
        @update:model-value="value => changeField(field, value)"
      />
    </UFormField>
  </div>
</template>
