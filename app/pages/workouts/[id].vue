<script setup lang="ts">
const workoutId = String(useRoute().params.id)
const previousPath = useRouter().options.history.state.back
const { find, update, remove } = useWorkouts()
const toast = useToast()

const workout = shallowRef<WorkoutRow | null>(null)
const loading = ref(true)
const deleting = ref(false)

const backPath = computed(() => workoutsBackPathOf(previousPath, workoutsWeekPathFor(workout.value?.scheduled_on ?? null)))

const showError = (error: unknown) => toast.add({ title: errorMessageOf(error), color: 'error' })

const save = async (input: WorkoutInput) => {
  try {
    await update(workoutId, input)
    toast.add({ title: `${input.title} foi salvo.`, color: 'success' })
    await navigateTo(workoutsWeekPathFor(input.scheduled_on))
  } catch (error) {
    showError(error)
  }
}

const deleteWorkout = async () => {
  if (!workout.value) return
  try {
    await remove(workoutId)
    toast.add({ title: `${workout.value.title} foi excluído.`, color: 'success' })
    await navigateTo(backPath.value)
  } catch (error) {
    showError(error)
  }
}

onMounted(async () => {
  try {
    workout.value = await find(workoutId)
  } catch (error) {
    showError(error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h1 class="text-2xl font-bold">
        Editar treino
      </h1>
      <UButton
        label="Voltar"
        icon="i-lucide-arrow-left"
        :to="backPath"
        color="neutral"
        variant="ghost"
      />
    </div>

    <p
      v-if="loading"
      class="text-muted"
    >
      Carregando…
    </p>
    <p
      v-else-if="!workout"
      class="text-muted"
    >
      Treino não encontrado. Ele pode ter sido excluído.
    </p>
    <template v-else>
      <WorkoutsForm
        :initial="workoutFormOf(workout)"
        submit-label="Salvar"
        :save="save"
      />
      <UButton
        label="Excluir treino"
        color="error"
        variant="soft"
        block
        @click="deleting = true"
      />
      <ConfirmModal
        v-model:open="deleting"
        :title="`Excluir ${workout.title}?`"
        description="O treino some da lista. Telas que já o estão mostrando continuam com ele até outro ser escolhido."
        confirm-label="Excluir"
        @confirm="deleteWorkout"
      />
    </template>
  </div>
</template>
