<script setup lang="ts">
usePwaUpdateToast()
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4 py-8">
    <div class="w-full max-w-sm">
      <slot />
    </div>
  </div>
</template>
