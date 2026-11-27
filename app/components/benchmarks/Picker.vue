<script setup lang="ts">
const emit = defineEmits<{
  pick: [benchmark: Benchmark]
}>()

const CATEGORY_FILTERS = [
  { label: 'Todos', category: null },
  ...BENCHMARK_CATEGORIES.map(category => ({ label: BENCHMARK_CATEGORY_LABELS[category], category }))
]

const toast = useToast()

const benchmarks = shallowRef<Benchmark[]>([])
const loading = ref(true)
const search = ref('')
const category = ref<BenchmarkCategory | null>(null)

const groups = computed(() => benchmarkGroupsOf(benchmarksMatching(benchmarks.value, search.value, category.value)))

onMounted(async () => {
  try {
    benchmarks.value = await useBenchmarks().list()
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="sticky top-0 z-10 -mb-2 flex flex-col gap-2 bg-default pt-4 pb-2">
      <UInput
        v-model="search"
        type="search"
        icon="i-lucide-search"
        placeholder="Buscar pelo nome"
        aria-label="Buscar benchmark pelo nome"
        autocomplete="off"
        class="w-full"
      />
      <UFieldGroup class="w-full">
        <UButton
          v-for="filter in CATEGORY_FILTERS"
          :key="filter.label"
          :label="filter.label"
          color="neutral"
          :variant="category === filter.category ? 'solid' : 'outline'"
          :aria-pressed="category === filter.category"
          class="grow justify-center"
          @click="category = filter.category"
        />
      </UFieldGroup>
    </div>
    <p
      v-if="loading"
      class="text-muted"
    >
      Carregando benchmarks…
    </p>
    <p
      v-else-if="!groups.length"
      class="text-muted"
    >
      Nenhum benchmark com esse nome.
    </p>
    <template v-else>
      <section
        v-for="group in groups"
        :key="group.category"
        class="flex flex-col gap-2"
      >
        <h3 class="text-sm font-semibold text-muted">
          {{ group.label }}
        </h3>
        <ul class="flex flex-col gap-2">
          <li
            v-for="benchmark in group.benchmarks"
            :key="benchmark.name"
          >
            <WorkoutsChoice
              :title="benchmark.name"
              :description="benchmark.description"
              :timer="benchmark.timer"
              @click="emit('pick', benchmark)"
            />
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>
