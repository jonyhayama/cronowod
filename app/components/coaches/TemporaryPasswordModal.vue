<script setup lang="ts">
import { useClipboard } from '@vueuse/core'

const props = defineProps<{
  issued: IssuedPassword
}>()

const open = defineModel<boolean>('open', { required: true })

const { copy, copied, isSupported: canCopy } = useClipboard()
const appUrl = useRequestURL().origin

const message = computed(() => temporaryPasswordMessageOf(appUrl, props.issued))
const whatsAppUrl = computed(() => whatsAppShareUrlOf(message.value))
</script>

<template>
  <UModal
    v-model:open="open"
    title="Senha temporária"
    description="Ela aparece só agora. Envie para a pessoa, que vai trocar no primeiro acesso."
  >
    <template #body>
      <dl class="flex flex-col gap-3">
        <div>
          <dt class="text-sm text-muted">
            E-mail
          </dt>
          <dd class="break-all font-medium">
            {{ issued.email }}
          </dd>
        </div>
        <div>
          <dt class="text-sm text-muted">
            Senha temporária
          </dt>
          <dd class="font-mono text-xl font-semibold tracking-wide">
            {{ issued.temporaryPassword }}
          </dd>
        </div>
      </dl>
    </template>
    <template #footer>
      <div class="flex w-full flex-col gap-2 sm:flex-row">
        <UButton
          v-if="canCopy"
          :label="copied ? 'Copiado' : 'Copiar'"
          color="neutral"
          variant="outline"
          block
          @click="copy(message)"
        />
        <UButton
          label="Compartilhar no WhatsApp"
          :to="whatsAppUrl"
          target="_blank"
          external
          block
        />
      </div>
    </template>
  </UModal>
</template>
