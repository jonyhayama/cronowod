import { useRegisterSW } from 'virtual:pwa-register/vue'

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * MS_PER_SECOND

export default defineNuxtPlugin(() => {
  const router = useRouter()

  const reloadUnlessTv = () => {
    if (router.currentRoute.value.path !== TV_PATH) window.location.reload()
  }

  const { needRefresh, updateServiceWorker } = useRegisterSW({
    immediate: true,
    onNeedReload: reloadUnlessTv,
    onRegisteredSW: (_url, registration) => {
      if (registration) setInterval(() => registration.update().catch(() => undefined), UPDATE_CHECK_INTERVAL_MS)
    }
  })

  return { provide: { pwaUpdate: reactive({ needRefresh, updateServiceWorker }) } }
})
