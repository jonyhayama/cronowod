<script setup lang="ts">
const emit = defineEmits<{
  pick: [benchmark: Benchmark]
}>()

const open = ref(false)

const pick = (benchmark: Benchmark) => {
  open.value = false
  emit('pick', benchmark)
}
</script>

<template>
  <USlideover
    v-model:open="open"
    title="Benchmarks"
    description="Girls, Heroes e Notables do CrossFit"
    :ui="{ body: 'pt-0 sm:pt-0' }"
  >
    <UButton
      label="Usar um benchmark"
      icon="i-lucide-trophy"
      color="neutral"
      variant="outline"
      block
    />
    <template #body>
      <BenchmarksPicker @pick="pick" />
    </template>
  </USlideover>
</template>
