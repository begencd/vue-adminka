<script setup lang="ts">
import type { Component } from "vue";

defineProps<{
  text?: string;
  icon?: Component;
  iconPosition?: "left" | "right";
  disabled?: boolean;
  iconSize?: "sm" | "md" | "lg";
  transparent?: boolean;
}>();

defineEmits<{
  (e: "click", event: Event): void;
}>();
</script>

<template>
  <button
    class="transition-colors rounded-lg flex items-center justify-center gap-2 px-2 py-2 text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#00a036]"
    :class="[transparent ? '' : 'bg-[#00a036] ']"
    @click="$emit('click', $event)"
    :disabled="disabled"
  >
    <component
      v-if="icon"
      :is="icon"
      class="h-5 w-5 sm:h-6 sm:w-6"
      :class="{
        'order-last': iconPosition === 'right',
        '!h-5 w-5 !sm:h-6 !sm:w-6 ': iconSize === 'md',
        '!h-4 w-4 !sm:h-5 !sm:w-5 ': iconSize === 'sm',
        '!h-6 w-6 !sm:h-7 !sm:w-7 ': iconSize === 'lg',
      }"
    />

    <span v-if="text">{{ text }}</span>
  </button>
</template>
