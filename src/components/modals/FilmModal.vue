<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import Button from "@/components/app/Button.vue";
import { useFilmsStore, useModalStore } from "@/stores";
import VideoPlayer from "@/components/players/VideoPlayer.vue";
import { storeToRefs } from "pinia";

const props = defineProps<{
  modalId: string;
}>();

const { closeModal } = useModalStore();
const { playerMovieData } = storeToRefs(useFilmsStore());
</script>

<template>
  <div class="relative p-4 h-full">
    <div class="absolute top-4 right-4 z-[2]">
      <Button
        :icon="XIcon"
        class="!bg-dark-modal-bg hover:!bg-dark-modal-bg/80"
        @click="closeModal(props.modalId)"
      />
    </div>
    <div class="h-full flex items-center justify-center">
      <VideoPlayer :filmData="playerMovieData" />
    </div>
  </div>
</template>
