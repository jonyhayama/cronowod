export const useWeekWorkouts = (gymId: string, weekStart: () => string) => {
  const workoutsApi = useWorkouts()
  const toast = useToast()

  const workouts = shallowRef<WorkoutRow[]>([])
  const loading = ref(true)

  const days = computed(() => weekDaysOf(weekStart()).map(day => ({
    day,
    workouts: workouts.value.filter(workout => workout.scheduled_on === day)
  })))

  const load = async (start: string) => {
    loading.value = true
    try {
      const found = await workoutsApi.listScheduledBetween(gymId, start, addDays(start, DAYS_IN_WEEK - 1))
      if (start === weekStart()) workouts.value = found
    } catch (error) {
      toast.add({ title: errorMessageOf(error), color: 'error' })
    } finally {
      if (start === weekStart()) loading.value = false
    }
  }

  watch(weekStart, load)
  onMounted(() => load(weekStart()))

  return { days, loading }
}
