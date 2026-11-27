<script setup lang="ts">
const { gymId } = useMembership().current()
const { create } = useWorkouts()
const toast = useToast()

const initialForm = emptyWorkoutForm(parseCalendarDay(useRoute().query.date) ?? '')

const save = async (input: WorkoutInput) => {
  try {
    await create(gymId, input)
    toast.add({ title: `${input.title} foi criado.`, color: 'success' })
    await navigateTo(WORKOUTS_PATH)
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h1 class="text-2xl font-bold">
        Novo treino
      </h1>
      <UButton
        label="Voltar"
        icon="i-lucide-arrow-left"
        :to="WORKOUTS_PATH"
        color="neutral"
        variant="ghost"
      />
    </div>
    <WorkoutsForm
      :initial="initialForm"
      submit-label="Criar treino"
      :save="save"
    />
  </div>
</template>
