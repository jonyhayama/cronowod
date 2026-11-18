<script setup lang="ts">
defineProps<{
  member: GymMember
  isSelf: boolean
}>()

const emit = defineEmits<{
  changeRole: [role: MemberRole]
  resetPassword: []
  remove: []
}>()
</script>

<template>
  <li class="flex flex-col gap-3 rounded-lg border border-default p-4 sm:flex-row sm:items-center">
    <div class="min-w-0 grow">
      <p class="truncate font-medium">
        {{ member.displayName }}
        <span
          v-if="isSelf"
          class="text-sm font-normal text-muted"
        >(você)</span>
      </p>
      <p class="truncate text-sm text-muted">
        {{ member.email }}
      </p>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <USelect
        :model-value="member.role"
        :items="MEMBER_ROLE_OPTIONS"
        aria-label="Papel"
        class="w-28"
        @update:model-value="emit('changeRole', $event)"
      />
      <UButton
        label="Redefinir senha"
        color="neutral"
        variant="outline"
        @click="emit('resetPassword')"
      />
      <UButton
        label="Remover"
        color="error"
        variant="soft"
        @click="emit('remove')"
      />
    </div>
  </li>
</template>
