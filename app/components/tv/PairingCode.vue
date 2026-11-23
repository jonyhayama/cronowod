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
  <section class="flex flex-1 items-center justify-center gap-[calc(6*var(--tv-w))] px-[calc(6*var(--tv-w))]">
    <div class="flex min-w-0 flex-col gap-[calc(4*var(--tv-h))]">
      <h1 class="text-[length:calc(6*var(--tv-h))] font-semibold text-neutral-300">
        Parear esta TV
      </h1>
      <p class="whitespace-nowrap font-mono text-[length:min(15*var(--tv-h),6.5*var(--tv-w))] font-bold leading-none tracking-[0.15em]">
        {{ formatPairingCode(code) }}
      </p>
      <p class="max-w-[calc(50*var(--tv-w))] text-[length:calc(4*var(--tv-h))] leading-snug text-neutral-300">
        No celular, entre no CronoWOD e toque em <strong class="text-white">Parear TV</strong> para digitar o código, ou aponte a câmera para o QR code.
      </p>
      <p class="text-[length:calc(3.5*var(--tv-h))] text-neutral-500">
        <template v-if="secondsLeft > 0">
          Expira em <TimerDigits :text="formatTimerSeconds(secondsLeft)" />
        </template>
        <template v-else>
          Gerando um novo código…
        </template>
      </p>
    </div>
    <img
      v-if="qrCode"
      :src="qrCode"
      :alt="`QR code para parear com o código ${code}`"
      class="aspect-square h-[calc(60*var(--tv-h))] shrink-0 rounded-[calc(2*var(--tv-h))]"
    >
  </section>
</template>
