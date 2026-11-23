<template>
  <div class="tv-stage flex select-none overflow-hidden bg-black text-white">
    <slot />
  </div>
</template>

<style scoped>
.tv-stage {
  --tv-h: 1vh;
  --tv-w: 1vw;
  font-family: 'Anton', Impact, 'Arial Narrow', sans-serif;
  font-synthesis: none;
  container-type: size;
}

@supports (height: 1cqh) {
  .tv-stage {
    --tv-h: 1cqh;
    --tv-w: 1cqw;
  }
}
</style>
