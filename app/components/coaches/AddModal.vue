<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

const props = defineProps<{
  gymId: string
}>()

const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{
  added: [coach: NewCoach, temporaryPassword: string | null]
}>()

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const emptyCoach = (): NewCoach => ({ displayName: '', email: '', role: 'coach' })

const coach = ref<NewCoach>(emptyCoach())

const { createCoach } = useAdminUsers()
const toast = useToast()

watch(open, (isOpen) => {
  if (isOpen) coach.value = emptyCoach()
})

const validate = (state: Partial<NewCoach>): FormError[] => [
  ...(state.displayName?.trim() ? [] : [{ name: 'displayName', message: 'Informe o nome.' }]),
  ...(EMAIL_PATTERN.test(state.email?.trim() ?? '') ? [] : [{ name: 'email', message: 'Informe um e-mail válido.' }])
]

const submit = async (event: FormSubmitEvent<NewCoach>) => {
  const newCoach = { ...event.data, displayName: event.data.displayName.trim(), email: event.data.email.trim().toLowerCase() }
  try {
    const temporaryPassword = await createCoach(props.gymId, newCoach)
    open.value = false
    emit('added', newCoach, temporaryPassword)
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Adicionar coach"
    description="A conta é criada com uma senha temporária, que a pessoa troca no primeiro acesso."
  >
    <template #body>
      <UForm
        id="add-coach"
        :state="coach"
        :validate="validate"
        :validate-on="['blur']"
        class="flex flex-col gap-4"
        @submit="submit"
      >
        <UFormField
          label="Nome"
          name="displayName"
        >
          <UInput
            v-model="coach.displayName"
            autocomplete="off"
            class="w-full"
          />
        </UFormField>
        <UFormField
          label="E-mail"
          name="email"
        >
          <UInput
            v-model="coach.email"
            type="email"
            autocomplete="off"
            class="w-full"
          />
        </UFormField>
        <UFormField
          label="Papel"
          name="role"
        >
          <USelect
            v-model="coach.role"
            :items="MEMBER_ROLE_OPTIONS"
            class="w-full"
          />
        </UFormField>
        <UButton
          type="submit"
          label="Adicionar"
          block
        />
      </UForm>
    </template>
  </UModal>
</template>
