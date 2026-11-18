<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({
  access: 'guest',
  layout: 'centered'
})

interface Credentials {
  email: string
  password: string
}

const credentials = reactive<Credentials>({ email: '', password: '' })
const captchaToken = ref<string | null>(null)
const captcha = useTemplateRef('captcha')

const route = useRoute()
const { signIn, mustChangePassword } = useAuth()
const toast = useToast()

const validate = (state: Partial<Credentials>): FormError[] => [
  ...(state.email?.trim() ? [] : [{ name: 'email', message: 'Informe seu e-mail.' }]),
  ...(state.password ? [] : [{ name: 'password', message: 'Informe sua senha.' }])
]

const submit = async (event: FormSubmitEvent<Credentials>) => {
  if (!captchaToken.value) return
  try {
    await signIn(event.data.email.trim(), event.data.password, captchaToken.value)
    await navigateTo(signedInRouteOf(mustChangePassword.value, route.query[REDIRECT_QUERY]))
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
    captcha.value?.reset()
  }
}
</script>

<template>
  <UCard>
    <template #header>
      <h1 class="text-2xl font-bold">
        CronoWOD
      </h1>
      <p class="text-sm text-muted">
        Entre com a conta que o admin da sua academia criou para você.
      </p>
    </template>

    <UForm
      :state="credentials"
      :validate="validate"
      :validate-on="['blur']"
      class="flex flex-col gap-4"
      @submit="submit"
    >
      <UFormField
        label="E-mail"
        name="email"
      >
        <UInput
          v-model="credentials.email"
          type="email"
          autocomplete="username"
          class="w-full"
        />
      </UFormField>
      <UFormField
        label="Senha"
        name="password"
      >
        <UInput
          v-model="credentials.password"
          type="password"
          autocomplete="current-password"
          class="w-full"
        />
      </UFormField>
      <TurnstileWidget
        ref="captcha"
        v-model="captchaToken"
      />
      <UButton
        type="submit"
        label="Entrar"
        :disabled="!captchaToken"
        block
      />
    </UForm>
  </UCard>
</template>
