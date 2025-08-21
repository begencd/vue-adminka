<script setup lang="ts">
import Button from "@/components/app/Button.vue";
import { XIcon } from "lucide-vue-next";
import { useModalStore } from "@/stores";
import { useRoute } from "vue-router";
import FilmsCategories from "@/components/categories/FilmsCategories.vue";
import MusicsCategories from "@/components/categories/MusicsCategories.vue";
import BooksCategories from "@/components/categories/BooksCategories.vue";
import VideosCategories from "@/components/categories/VideosCategories.vue";

const props = defineProps<{
  modalId: string;
}>();

const { closeModal } = useModalStore();
const route = useRoute();
</script>

<template>
  <div class="p-4 flex flex-col gap-4">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold">Категории</h1>
      <Button :icon="XIcon" @click="closeModal(props.modalId)" />
    </div>
    <div class="flex flex-wrap gap-4 mt-2">
      <FilmsCategories
        :modal-id="props.modalId"
        v-if="route.path.includes('films')"
      />
      <MusicsCategories
        :modal-id="props.modalId"
        v-else-if="route.path.includes('musics')"
      />
      <BooksCategories
        :modal-id="props.modalId"
        v-else-if="route.path.includes('books')"
      />
      <VideosCategories
        :modal-id="props.modalId"
        v-else-if="route.path.includes('videos')"
      />
    </div>
  </div>
</template>
