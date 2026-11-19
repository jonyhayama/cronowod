<script setup lang="ts">
usePwaUpdateToast()

const { user, signOut } = useAuth()
const { membership } = useMembership()

const navigationLinks = computed(() => [
  { label: 'Telas', to: HOME_PATH },
  { label: 'Treinos', to: WORKOUTS_PATH },
  ...(membership.value?.role === 'admin' ? [{ label: 'Coaches', to: COACHES_PATH }] : [])
])

watch(user, (current) => {
  if (!current) navigateTo(LOGIN_PATH)
})
</script>

<template>
  <div class="min-h-screen">
    <OfflineBanner />
    <header class="border-b border-default">
      <div class="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3">
        <span class="truncate font-semibold">{{ membership?.gymName }}</span>
        <nav class="ml-auto flex shrink-0 items-center gap-1">
          <UButton
            v-for="link in navigationLinks"
            :key="link.to"
            :label="link.label"
            :to="link.to"
            color="neutral"
            variant="ghost"
            active-color="primary"
            active-variant="soft"
          />
          <UButton
            label="Sair"
            color="neutral"
            variant="outline"
            @click="signOut"
          />
        </nav>
      </div>
    </header>
    <main class="mx-auto max-w-3xl px-4 py-6">
      <slot />
    </main>
  </div>
</template>
