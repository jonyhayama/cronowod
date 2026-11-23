<script setup lang="ts">
const props = defineProps<{
  text: string
}>()

const cells = computed(() => timerCellsOf(props.text))
</script>

<template>
  <span class="inline-flex whitespace-nowrap">
    <span class="sr-only">{{ text }}</span>
    <span
      v-for="(cell, index) in cells"
      :key="index"
      aria-hidden="true"
      class="inline-block shrink-0 text-center"
      :style="{ width: `${cell.widthEm}em` }"
    >{{ cell.character }}</span>
  </span>
</template>
