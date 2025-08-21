```vue
<template>
  <transition name="slide">
    <div
      v-if="isVisible"
      class="fixed top-0 left-0 z-[9999] bg-white flex items-center justify-center w-full h-full"
    >
      <img
        class="h-auto lg:h-[70%] animate-pulse"
        src="../../assets/image/2025.jpg"
        alt="Loading"
      />
    </div>
  </transition>
</template>

<script lang="ts" setup>
import { ref } from "vue";

const isVisible = ref<boolean>(false);

const showLoader = (): void => {
  isVisible.value = true;
  setTimeout(() => {
    isVisible.value = false;
  }, 1000);
};

showLoader();
</script>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  opacity: 1;
}

.slide-enter-from {
  opacity: 0;
}

.slide-leave-to {
  opacity: 0;
}
</style>
