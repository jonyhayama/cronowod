export const useUnscheduledWorkouts = (gymId: string) => {
  const workoutsApi = useWorkouts()
  const toast = useToast()

  const workouts = shallowRef<WorkoutRow[]>([])
  const loading = ref(true)

  const sortedWorkouts = computed(() => workouts.value.toSorted((first, second) => first.title.localeCompare(second.title, 'pt-BR')))

  onMounted(async () => {
    try {
      workouts.value = await workoutsApi.listUnscheduled(gymId)
    } catch (error) {
      toast.add({ title: errorMessageOf(error), color: 'error' })
    } finally {
      loading.value = false
    }
  })

  return { workouts: sortedWorkouts, loading }
}
