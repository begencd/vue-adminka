<script lang="ts" setup>
import Card from "@/components/cards/Card.vue";
import CategoryTitle from "@/components/CategoryTitle.vue";
import { useGetMoviesQuery } from "@/queries/useFilmsQueries";
import { useAppStore, useFilmsStore } from "@/stores";
import { Flame } from "lucide-vue-next";
import GridWrapper from "@/components/app/GridWrapper.vue";
import { storeToRefs } from "pinia";
import { onUnmounted, ref, watch } from "vue";
import { useInfiniteScroll } from "@vueuse/core";

const scrollElement = ref<HTMLElement | null>(null);
const filmsStore = useFilmsStore();
const { moviesPaginationData, activeCategoryName, moviesList } =
  storeToRefs(filmsStore);
const { appendMoviesList, resetMoviesList } = filmsStore;
const { searchQuery } = storeToRefs(useAppStore());

const { data: moviesResData, isLoading } =
  useGetMoviesQuery(moviesPaginationData);

watch(
  moviesResData,
  (newData) => {
    if (newData) {
      if (moviesPaginationData.value.page === 1) resetMoviesList();
      const newVideos = newData.results || [];
      appendMoviesList(newVideos);
    }
  },
  { immediate: true }
);

useInfiniteScroll(
  scrollElement,
  async () => {
    if (isLoading.value || !moviesResData.value?.next) return;
    filmsStore.setMoviesPaginationData({
      ...moviesPaginationData.value,
      page: (moviesPaginationData.value.page || 1) + 1,
    });
  },
  { distance: 100 }
);

onUnmounted(() => {
  filmsStore.setMoviesPaginationData({
    ...moviesPaginationData.value,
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
      v-if="searchQuery.length <= 0"
    />
    <h1 class="font-bold text-2xl" v-else>
      Gözleg: <span class="font-normal text-xl">{{ searchQuery }}</span>
    </h1>
    <GridWrapper>
      <Card
        v-for="movie in moviesList"
        :key="movie.id"
        class="aspect-[9/16]"
        :img-url="movie.thumbnail"
        type="film"
        :title="movie.name"
        :movie-url="movie.video"
        :movie="movie"
        :is-video="false"
      />
    </GridWrapper>

    <Loading v-if="isLoading" class="flex justify-center" />
  </div>
</template>
145914
