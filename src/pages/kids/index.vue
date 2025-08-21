<script lang="ts" setup>
import Card from "@/components/cards/Card.vue";
import CategoryTitle from "@/components/CategoryTitle.vue";
import { useKidsStore } from "@/stores";
import { Flame } from "lucide-vue-next";
import GridWrapper from "@/components/app/GridWrapper.vue";
import { storeToRefs } from "pinia";
import { onUnmounted, ref, watch } from "vue";
import { useInfiniteScroll } from "@vueuse/core";
import { useGetKidsQuery } from "@/queries/useVideosQueries";

const scrollElement = ref<HTMLElement | null>(null);
const kidsStore = useKidsStore();
const { kidsPaginationData, kidsData } = storeToRefs(kidsStore);
const { setKidsData } = kidsStore;

const { data: moviesResData, isLoading } = useGetKidsQuery(kidsPaginationData);

watch(
  moviesResData,
  (newData) => {
    if (newData) {
      const currentMovies = kidsData.value?.results || [];
      const newMovies = newData.results || [];
      setKidsData({
        ...newData,
        results:
          kidsPaginationData.value.page === 1
            ? newMovies
            : [...currentMovies, ...newMovies],
      });
    }
  },
  { immediate: true }
);

useInfiniteScroll(
  scrollElement,
  async () => {
    if (isLoading.value || !moviesResData.value?.next) return;
    kidsStore.setKidsPaginationData({
      ...kidsPaginationData.value,
      page: (kidsPaginationData.value.page || 1) + 1,
    });
  },
  { distance: 100 }
);

onUnmounted(() => {
  kidsStore.setKidsPaginationData({
    ...kidsPaginationData.value,
    page: 1,
  });
});
</script>

<template>
  <div
    class="flex flex-col gap-4 w-full overflow-y-auto max-h-full"
    ref="scrollElement"
  >
    <CategoryTitle
      icon-pos="start"
      :icon="Flame"
      :title="$t('bookPage.kids')"
    />
    <GridWrapper
      class="sm:!grid-cols-2 lg:!grid-cols-3 xl:!grid-cols-4 2xl:!grid-cols-6"
      v-if="kidsData?.results?.length"
    >
      <Card
        v-for="movie in kidsData.results"
        :key="movie.id"
        class="aspect-video"
        :img-url="movie.thumbnail"
        type="film"
        :title="movie.name"
        :movie-url="movie.video"
      />
    </GridWrapper>
    <div
      v-else
      class="w-full text-center text-gray-500 dark:text-gray-400 text-lg py-10"
    >
      {{ $t("notFound") }}
    </div>
    <div v-if="isLoading" class="flex justify-center w-full">
      <Loading />
    </div>
  </div>
</template>
