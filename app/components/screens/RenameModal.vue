<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

const props = defineProps<{
  screen: ScreenRow
}>()

const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{
  renamed: []
}>()

interface NewName {
  name: string
}

const newName = reactive<NewName>({ name: props.screen.name })

const { rename } = useScreens()
const toast = useToast()

const validate = (state: Partial<NewName>): FormError[] =>
  state.name?.trim() ? [] : [{ name: 'name', message: 'Dê um nome para a TV.' }]

const submit = async (event: FormSubmitEvent<NewName>) => {
  try {
    await rename(props.screen.id, event.data.name.trim())
    emit('renamed')
    open.value = false
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="`Renomear ${screen.name}`"
    description="O nome aparece na TV enquanto ela aguarda um treino."
  >
    <template #body>
      <UForm
        :state="newName"
        :validate="validate"
        :validate-on="['blur']"
        class="flex flex-col gap-4"
        @submit="submit"
      >
        <UFormField
          label="Nome da TV"
          name="name"
        >
          <UInput
            v-model="newName.name"
            autocomplete="off"
            class="w-full"
          />
        </UFormField>
        <UButton
          type="submit"
          label="Salvar"
          block
        />
      </UForm>
    </template>
  </UModal>
</template>
