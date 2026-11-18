<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

interface Pairing {
  code: string
  screenName: string
}

const route = useRoute()
const { gymId } = useMembership().current()
const { claim } = useScreens()
const toast = useToast()

const pairing = reactive<Pairing>({
  code: typeof route.query.code === 'string' ? formatPairingCode(normalizePairingCode(route.query.code)) : '',
  screenName: ''
})

const validate = (state: Partial<Pairing>): FormError[] => [
  ...(normalizePairingCode(state.code ?? '') ? [] : [{ name: 'code', message: 'Digite o código que aparece na TV.' }]),
  ...(state.screenName?.trim() ? [] : [{ name: 'screenName', message: 'Dê um nome para a TV.' }])
]

const submit = async (event: FormSubmitEvent<Pairing>) => {
  const screenName = event.data.screenName.trim()
  try {
    await claim(gymId, normalizePairingCode(event.data.code), screenName)
    toast.add({ title: `${screenName} pareada.`, color: 'success' })
    await navigateTo(HOME_PATH)
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-bold">
        Parear TV
      </h1>
      <p class="text-muted">
        Abra <code>/tv</code> no navegador da TV e digite o código que aparece na tela.
      </p>
    </div>

    <UForm
      :state="pairing"
      :validate="validate"
      :validate-on="['blur']"
      class="flex max-w-sm flex-col gap-4"
      @submit="submit"
    >
      <UFormField
        label="Código da TV"
        name="code"
      >
        <UInput
          v-model="pairing.code"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          placeholder="ABCD 2345"
          size="xl"
          class="w-full"
          :ui="{ base: 'font-mono uppercase tracking-widest' }"
        />
      </UFormField>
      <UFormField
        label="Nome da TV"
        name="screenName"
      >
        <UInput
          v-model="pairing.screenName"
          autocomplete="off"
          placeholder="TV da frente"
          class="w-full"
        />
      </UFormField>
      <div class="flex gap-2">
        <UButton
          label="Cancelar"
          color="neutral"
          variant="outline"
          :to="HOME_PATH"
        />
        <UButton
          type="submit"
          label="Parear"
          class="grow justify-center"
        />
      </div>
    </UForm>
  </div>
</template>
