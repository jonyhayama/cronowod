<script setup lang="ts">
type MemberAction = 'reset_password' | 'remove'

interface PendingAction {
  action: MemberAction
  member: GymMember
}

const CONFIRMATIONS: Record<MemberAction, (member: GymMember) => { title: string, description: string, confirmLabel: string }> = {
  reset_password: member => ({
    title: `Redefinir a senha de ${member.displayName}?`,
    description: 'A senha atual deixa de funcionar, e você recebe uma senha temporária para enviar.',
    confirmLabel: 'Redefinir senha'
  }),
  remove: member => ({
    title: `Remover ${member.displayName}?`,
    description: 'A pessoa perde o acesso à academia na hora.',
    confirmLabel: 'Remover'
  })
}

const { gymId } = useMembership().current()
const { user } = useAuth()
const adminUsers = useAdminUsers()
const toast = useToast()

const members = ref<GymMember[]>([])
const loading = ref(true)
const adding = ref(false)
const issued = ref<IssuedPassword | null>(null)
const pending = ref<PendingAction | null>(null)

const confirmation = computed(() => pending.value && CONFIRMATIONS[pending.value.action](pending.value.member))

const showError = (error: unknown) => toast.add({ title: errorMessageOf(error), color: 'error' })

const loadMembers = async () => {
  try {
    members.value = await adminUsers.listMembers(gymId)
  } catch (error) {
    showError(error)
  } finally {
    loading.value = false
  }
}

const showAdded = async (coach: NewCoach, temporaryPassword: string | null) => {
  if (temporaryPassword) issued.value = { email: coach.email, temporaryPassword }
  else toast.add({ title: `${coach.displayName} já tinha conta e entra com a senha que já usa.`, color: 'success' })
  await loadMembers()
}

const changeRole = async (member: GymMember, role: MemberRole) => {
  try {
    await adminUsers.changeRole(gymId, member.userId, role)
    toast.add({ title: `${member.displayName} agora é ${role}.`, color: 'success' })
  } catch (error) {
    showError(error)
  }
  await loadMembers()
}

const resetPassword = async (member: GymMember) => {
  const temporaryPassword = await adminUsers.resetPassword(gymId, member.userId)
  issued.value = { email: member.email ?? '', temporaryPassword }
}

const removeMember = async (member: GymMember) => {
  await adminUsers.removeMember(gymId, member.userId)
  toast.add({ title: `${member.displayName} não faz mais parte da academia.`, color: 'success' })
  await loadMembers()
}

const MEMBER_ACTIONS: Record<MemberAction, (member: GymMember) => Promise<void>> = {
  reset_password: resetPassword,
  remove: removeMember
}

const runPendingAction = async () => {
  if (!pending.value) return
  const { action, member } = pending.value
  try {
    await MEMBER_ACTIONS[action](member)
  } catch (error) {
    showError(error)
  }
}

onMounted(loadMembers)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h1 class="text-2xl font-bold">
        Coaches
      </h1>
      <UButton
        label="Adicionar coach"
        @click="adding = true"
      />
    </div>

    <p
      v-if="loading"
      class="text-muted"
    >
      Carregando…
    </p>
    <ul
      v-else
      class="flex flex-col gap-2"
    >
      <CoachesMemberCard
        v-for="member in members"
        :key="member.userId"
        :member="member"
        :is-self="member.userId === user?.id"
        @change-role="changeRole(member, $event)"
        @reset-password="pending = { action: 'reset_password', member }"
        @remove="pending = { action: 'remove', member }"
      />
    </ul>

    <CoachesAddModal
      v-model:open="adding"
      :gym-id="gymId"
      @added="showAdded"
    />
    <CoachesTemporaryPasswordModal
      v-if="issued"
      :open="!!issued"
      :issued="issued"
      @update:open="issued = null"
    />
    <ConfirmModal
      v-if="confirmation"
      :open="!!pending"
      :title="confirmation.title"
      :description="confirmation.description"
      :confirm-label="confirmation.confirmLabel"
      @update:open="pending = null"
      @confirm="runPendingAction"
    />
  </div>
</template>
