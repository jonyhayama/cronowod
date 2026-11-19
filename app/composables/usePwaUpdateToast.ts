const UPDATE_TOAST_ID = 'pwa-update'

export const usePwaUpdateToast = () => {
  const { $pwaUpdate } = useNuxtApp()
  const toast = useToast()

  watch(() => $pwaUpdate.needRefresh, (needRefresh) => {
    if (!needRefresh) return
    toast.add({
      id: UPDATE_TOAST_ID,
      title: 'Nova versão disponível',
      description: 'Atualize para usar a versão mais recente.',
      icon: 'i-lucide-refresh-cw',
      duration: 0,
      actions: [{ label: 'Atualizar', onClick: () => $pwaUpdate.updateServiceWorker() }]
    })
  }, { immediate: true })
}
