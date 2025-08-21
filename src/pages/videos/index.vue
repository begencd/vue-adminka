<script lang="ts" setup>
import Card from "@/components/cards/Card.vue";
import CategoryTitle from "@/components/CategoryTitle.vue";
import { useGetVideosQuery } from "@/queries/useVideosQueries";
import { useVideosStore } from "@/stores";
import { Flame } from "lucide-vue-next";
import GridWrapper from "@/components/app/GridWrapper.vue";
import { storeToRefs } from "pinia";
import { onUnmounted, ref, watch } from "vue";
import { useInfiniteScroll } from "@vueuse/core";

const scrollElement = ref<HTMLElement | null>(null);
const videosStore = useVideosStore();
const { videosPaginationData, activeCategoryName, videosList } =
  storeToRefs(videosStore);
const { appendVideosList, resetVideosList } = videosStore;

const { data: videosResData, isLoading } =
  useGetVideosQuery(videosPaginationData);

watch(
  videosResData,
  (newData) => {
    if (newData) {
      if (videosPaginationData.value.page === 1) resetVideosList();
      const newVideos = newData.results || [];
      appendVideosList(newVideos);
    }
  },
  { immediate: true }
);

useInfiniteScroll(
  scrollElement,
  async () => {
    if (isLoading.value || !videosResData.value?.next) return;
    videosStore.setVideosPaginationData({
      ...videosPaginationData.value,
      page: (videosPaginationData.value.page || 1) + 1,
    });
  },
  { distance: 100 }
);

onUnmounted(() => {
  videosStore.setVideosPaginationData({
    ...videosPaginationData.value,
    page: 1,
  });
});
</script>

<template>
  <div
    class="flex flex-col gap-4 w-full 2xl:max-w-[2500px] mx-auto p-4 overflow-y-auto max-h-full"
    ref="scrollElement"
  >
    <CategoryTitle
      icon-pos="start"
      :icon="Flame"
      :title="activeCategoryName!"
    />
    <GridWrapper
      class="sm:!grid-cols-2 lg:!grid-cols-3 xl:!grid-cols-4 2xl:!grid-cols-6"
    >
      <Card
        v-for="video in videosList"
        :key="video.id"
        class="aspect-video"
        :img-url="video.thumbnail"
        type="film"
        :title="video.title"
        :movie-url="video.video"
        :is-video="true"
      />
    </GridWrapper>
    <div v-if="isLoading" class="flex justify-center items-center">
      <Loading />
    </div>
  </div>
</template>
