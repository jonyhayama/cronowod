<script setup lang="ts" generic="Form extends TimerFormState">
const form = defineModel<Form>({ required: true })

const TIMER_TYPE_OPTIONS = Object.entries(TIMER_TYPE_LABELS).map(([value, label]) => ({ value, label }))

const fields = computed(() => timerFieldsOf(form.value.type))

const changeType = (type: TimerType) => {
  form.value = withTimerDefaults({ ...form.value, type })
}

const changeField = (field: TimerFormField, value: string) => {
  form.value = { ...form.value, [field]: value }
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
    v-for="field in fields"
    :key="field"
    :label="TIMER_FIELD_LABELS[field]"
    :name="field"
  >
    <UInput
      :model-value="form[field]"
      :inputmode="field === 'rounds' ? 'numeric' : 'text'"
      :placeholder="field === 'rounds' ? '' : '0:00'"
      autocomplete="off"
      class="w-full"
      @update:model-value="value => changeField(field, String(value))"
    />
  </UFormField>
</template>
