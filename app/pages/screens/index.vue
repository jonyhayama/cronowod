<script setup lang="ts">
const { gymId, role } = useMembership().current()
const screensApi = useScreens()
const toast = useToast()

const screens = shallowRef<ScreenRow[]>([])
const loading = ref(true)
const renaming = shallowRef<ScreenRow | null>(null)
const unpairing = shallowRef<ScreenRow | null>(null)

const isAdmin = role === 'admin'

const sortedScreens = computed(() => screens.value.toSorted((first, second) => first.name.localeCompare(second.name, 'pt-BR')))

const showError = (error: unknown) => toast.add({ title: errorMessageOf(error), color: 'error' })

const loadScreens = async () => {
  try {
    screens.value = await screensApi.list(gymId)
  } catch (error) {
    showError(error)
  } finally {
    loading.value = false
  }
}

const withoutScreen = (screenId: string) => screens.value.filter(screen => screen.id !== screenId)

const applyChange = (change: ScreenChange) => {
  if (change.eventType !== 'DELETE') screens.value = [...withoutScreen(change.new.id), change.new]
  else if (change.old.id) screens.value = withoutScreen(change.old.id)
}

useScreenChanges(`gym_id=eq.${gymId}`, { connected: loadScreens, changed: applyChange })

onMounted(loadScreens)

const unpair = async () => {
  if (!unpairing.value) return
  const { id, name } = unpairing.value
  try {
    await screensApi.unpair(id)
    screens.value = withoutScreen(id)
    toast.add({ title: `${name} foi despareada e volta a mostrar um código.`, color: 'success' })
  } catch (error) {
    showError(error)
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h1 class="text-2xl font-bold">
        Telas
      </h1>
      <UButton
        label="Parear TV"
        :to="PAIR_PATH"
      />
    </div>

    <p
      v-if="loading"
      class="text-muted"
    >
      Carregando…
    </p>
    <p
      v-else-if="!sortedScreens.length"
      class="text-muted"
    >
      Nenhuma TV pareada ainda. Abra <code>/tv</code> no navegador da TV e toque em Parear TV.
    </p>
    <ul
      v-else
      class="flex flex-col gap-2"
    >
      <ScreensScreenCard
        v-for="screen in sortedScreens"
        :key="screen.id"
        :screen="screen"
        :can-manage="isAdmin"
        @rename="renaming = screen"
        @unpair="unpairing = screen"
      />
    </ul>

    <ScreensRenameModal
      v-if="renaming"
      :key="renaming.id"
      :open="!!renaming"
      :screen="renaming"
      @update:open="renaming = null"
      @renamed="loadScreens"
    />
    <ConfirmModal
      v-if="unpairing"
      :open="!!unpairing"
      :title="`Desparear ${unpairing.name}?`"
      description="A TV para de mostrar o timer e volta a exibir um código de pareamento."
      confirm-label="Desparear"
      @update:open="unpairing = null"
      @confirm="unpair"
    />
  </div>
</template>
