<script lang="ts" setup>
import { GalleryVertical } from "lucide-vue-next";

defineProps<{
  title: string;
  href: string;
  image?: string;
}>();

defineEmits(["custom-click"]);
</script>

<template>
  <div
    @click="$emit('custom-click')"
    class="p-2 rounded-lg bg-dark-secondary hover:scale-105 transition-all h-[100px] mb-auto cursor-pointer w-full relative overflow-hidden"
  >
    <span class="font-semibold text-xs">{{ title }}</span>
    <div
      v-if="image"
      class="absolute -bottom-2 -right-1 size-[60px] rounded-full"
    >
      <GalleryVertical v-if="image === 'all'" />
      <img
        v-else
        :src="image"
        alt="Image"
        class="w-full h-full rounded-full object-cover"
      />
    </div>
  </div>
</template>
