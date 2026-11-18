export const useAuth = () => {
  const supabase = useSupabase()
  const session = useSession()
  const { clear: clearMembership } = useMembership()
  const { setOwnPassword } = useAdminUsers()

  const user = computed(() => session.value && !session.value.user.is_anonymous ? session.value.user : null)
  const mustChangePassword = computed(() => user.value?.app_metadata.must_change_password === true)

  const signIn = async (email: string, password: string, captchaToken: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } })
    if (error) throw new AppError(error.code ?? UNEXPECTED_ERROR, { cause: error })
    session.value = data.session
  }

  const signOut = async () => {
    await supabase.auth.signOut({ scope: 'local' })
    session.value = null
    clearMembership()
  }

  const changePassword = async (password: string, captchaToken: string) => {
    const email = user.value?.email
    if (!email) throw new AppError(UNEXPECTED_ERROR)
    await setOwnPassword(password)
    // A password set through the admin API ends all of the user's sessions, so a refresh fails; a new sign-in brings the cleared flag
    await signIn(email, password, captchaToken)
  }

  return { user, mustChangePassword, signIn, signOut, changePassword }
}
