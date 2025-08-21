<script lang="ts" setup>
import type { Component } from "vue";

defineProps<{
  title: string;
  icon?: Component;
  iconPos: "start" | "end";
  href?: string;
}>();
</script>

<template>
  <RouterLink :to="href!">
    <h1
      class="flex items-center gap-2 font-semibold text-lg"
      :class="[iconPos === 'end' ? 'justify-between' : 'justify-start']"
    >
      <component
        :is="icon"
        v-if="icon && iconPos === 'start'"
        class="h-6 w-6"
      />
      <span>{{ title }}</span>
      <component :is="icon" v-if="icon && iconPos === 'end'" class="h-6 w-6" />
    </h1>
  </RouterLink>
</template>
