import type { Json, Tables } from '#shared/types/database'

export type WorkoutRow = Tables<'workouts'>

const toJson = (input: WorkoutInput) => ({ ...input, timer: input.timer as unknown as NonNullable<Json> })

export const useWorkouts = () => {
  const supabase = useSupabase()

  const list = async (gymId: string) => {
    const { data, error } = await supabase.from('workouts').select().eq('gym_id', gymId)
    if (error) throw new AppError(error.code, { cause: error })
    return data
  }

  const listScheduledBetween = async (gymId: string, firstDay: string, lastDay: string) => {
    const { data, error } = await supabase
      .from('workouts')
      .select()
      .eq('gym_id', gymId)
      .gte('scheduled_on', firstDay)
      .lte('scheduled_on', lastDay)
      .order('created_at')
    if (error) throw new AppError(error.code, { cause: error })
    return data
  }

  const listUnscheduled = async (gymId: string) => {
    const { data, error } = await supabase.from('workouts').select().eq('gym_id', gymId).is('scheduled_on', null)
    if (error) throw new AppError(error.code, { cause: error })
    return data
  }

  const find = async (workoutId: string) => {
    const { data, error } = await supabase.from('workouts').select().eq('id', workoutId).maybeSingle()
    if (error) throw new AppError(error.code, { cause: error })
    return data
  }

  const create = async (gymId: string, input: WorkoutInput) => {
    const { error } = await supabase.from('workouts').insert({ gym_id: gymId, ...toJson(input) })
    if (error) throw new AppError(error.code, { cause: error })
  }

  const update = async (workoutId: string, input: WorkoutInput) => {
    const { data, error } = await supabase.from('workouts').update(toJson(input)).eq('id', workoutId).select('id')
    if (error) throw new AppError(error.code, { cause: error })
    if (!data.length) throw new AppError(NOT_ALLOWED)
  }

  const remove = async (workoutId: string) => {
    const { data, error } = await supabase.from('workouts').delete().eq('id', workoutId).select('id')
    if (error) throw new AppError(error.code, { cause: error })
    if (!data.length) throw new AppError(NOT_ALLOWED)
  }

  return { list, listScheduledBetween, listUnscheduled, find, create, update, remove }
}
