<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({
  access: 'account',
  layout: 'centered'
})

interface NewPassword {
  password: string
  confirmation: string
}

const newPassword = reactive<NewPassword>({ password: '', confirmation: '' })
const captchaToken = ref<string | null>(null)
const captcha = useTemplateRef('captcha')

const route = useRoute()
const { mustChangePassword, changePassword, signOut } = useAuth()
const toast = useToast()

const validate = (state: Partial<NewPassword>): FormError[] => [
  ...((state.password?.length ?? 0) >= MINIMUM_PASSWORD_LENGTH
    ? []
    : [{ name: 'password', message: `Use pelo menos ${MINIMUM_PASSWORD_LENGTH} caracteres.` }]),
  ...(state.confirmation === state.password ? [] : [{ name: 'confirmation', message: 'As senhas não conferem.' }])
]

const submit = async (event: FormSubmitEvent<NewPassword>) => {
  if (!captchaToken.value) return
  try {
    await changePassword(event.data.password, captchaToken.value)
    toast.add({ title: 'Senha alterada.', color: 'success' })
    await navigateTo(signedInRouteOf(false, route.query[REDIRECT_QUERY]))
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
    captcha.value?.reset()
  }
}

const leave = async () => {
  await signOut()
  await navigateTo(LOGIN_PATH)
}
</script>

<template>
  <UCard>
    <template #header>
      <h1 class="text-2xl font-bold">
        {{ mustChangePassword ? 'Crie sua senha' : 'Trocar senha' }}
      </h1>
      <p
        v-if="mustChangePassword"
        class="text-sm text-muted"
      >
        Você entrou com uma senha temporária. Escolha uma senha sua para continuar.
      </p>
    </template>

    <UForm
      :state="newPassword"
      :validate="validate"
      :validate-on="['blur']"
      class="flex flex-col gap-4"
      @submit="submit"
    >
      <UFormField
        label="Nova senha"
        name="password"
        :hint="`Mínimo de ${MINIMUM_PASSWORD_LENGTH} caracteres`"
      >
        <UInput
          v-model="newPassword.password"
          type="password"
          autocomplete="new-password"
          class="w-full"
        />
      </UFormField>
      <UFormField
        label="Confirme a nova senha"
        name="confirmation"
      >
        <UInput
          v-model="newPassword.confirmation"
          type="password"
          autocomplete="new-password"
          class="w-full"
        />
      </UFormField>
      <TurnstileWidget
        ref="captcha"
        v-model="captchaToken"
      />
      <UButton
        type="submit"
        label="Salvar senha"
        :disabled="!captchaToken"
        block
      />
      <UButton
        label="Sair"
        color="neutral"
        variant="ghost"
        block
        @click="leave"
      />
    </UForm>
  </UCard>
</template>
