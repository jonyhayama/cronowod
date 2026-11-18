<script setup lang="ts">
import { useQRCode } from '@vueuse/integrations/useQRCode'

const props = defineProps<{
  code: string
  secondsLeft: number
}>()

const QR_CODE_OPTIONS = { margin: 2, width: 640 }

const router = useRouter()

const pairUrl = computed(() =>
  new URL(router.resolve({ path: PAIR_PATH, query: { code: props.code } }).href, window.location.origin).href)

const qrCode = useQRCode(pairUrl, QR_CODE_OPTIONS)
</script>

<template>
  <section class="flex flex-1 items-center justify-center gap-[6vw] px-[6vw]">
    <div class="flex min-w-0 flex-col gap-[4vh]">
      <h1 class="text-[6vh] font-semibold text-neutral-300">
        Parear esta TV
      </h1>
      <p class="whitespace-nowrap font-mono text-[length:min(15vh,6.5vw)] font-bold leading-none tracking-[0.15em]">
        {{ formatPairingCode(code) }}
      </p>
      <p class="max-w-[50vw] text-[4vh] leading-snug text-neutral-300">
        No celular, entre no CronoWOD e toque em <strong class="text-white">Parear TV</strong> para digitar o código, ou aponte a câmera para o QR code.
      </p>
      <p class="text-[3.5vh] text-neutral-500">
        {{ secondsLeft > 0 ? `Expira em ${formatTimerSeconds(secondsLeft)}` : 'Gerando um novo código…' }}
      </p>
    </div>
    <img
      v-if="qrCode"
      :src="qrCode"
      :alt="`QR code para parear com o código ${code}`"
      class="aspect-square h-[60vh] shrink-0 rounded-[2vh]"
    >
  </section>
</template>
