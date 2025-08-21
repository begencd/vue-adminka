<script lang="ts" setup>
import { getData } from "@/api/crudApi";
import { API_ENDPOINTS } from "@/api/endPoints";
import CategoryTitle from "@/components/CategoryTitle.vue";
import MusicsCarusel from "@/components/MusicsCarusel.vue";
import { useGetMusicCategoriesQuery } from "@/queries/useMusicsQueries";
import { useMusicsStore } from "@/stores";
import type { Category, MusicsResponse } from "@/types/ResponseTypes";
import { isEmptyObject } from "@/utils/helper";
import { useQueries } from "@tanstack/vue-query";
import { ChevronRight } from "lucide-vue-next";
import { storeToRefs } from "pinia";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";

const {
  setMusicsPaginationData,
  setPlaylistFromCategory,
  togglePlay,
  setMusicsCategoriesPaginationData,
  updateCategoryMusics,
} = useMusicsStore();

const {
  activeMusic,
  isPlaying,
  musicsPaginationData,
  musicsCategoriesPaginationData,
  categoryMusicsData,
} = storeToRefs(useMusicsStore());
const isEnabled = ref<boolean>(true);
const { data: musicsCategoriesData } = useGetMusicCategoriesQuery({
  enabled: isEnabled.value,
  value: { home: true },
});
const categoryIds = computed<number[]>(() => {
  if (!musicsCategoriesData.value) return [];
  return (musicsCategoriesData.value as Category[]).map(
    (category) => category.id
  );
});

watch(categoryIds, (ids) => {
  if (ids.length) {
    const paginationObj = ids.reduce((acc, id) => {
      acc[id] = { page: 1, page_size: 20, categories: id.toString() };
      return acc;
    }, {} as Record<number, { page: number; page_size: number; categories: string }>);

    setMusicsCategoriesPaginationData(paginationObj);
  }
});

onMounted(() => {
  if (!musicsPaginationData.value.home) {
    setMusicsPaginationData({ home: true });
    isEnabled.value = true;
  } else {
    isEnabled.value = true;
  }
});

onUnmounted(() => {
  if (isPlaying.value) {
    togglePlay();
  }
});

const queries = computed(() => {
  return categoryIds.value.length
    ? categoryIds.value.map((id) => {
        const categoryPagination = musicsCategoriesPaginationData.value[id] || {
          page: 1,
          page_size: 20,
          categories: id.toString(),
        };

        return {
          queryKey: ["musics", id, categoryPagination.page],
          queryFn: async () => {
            const res = await getData<MusicsResponse>(
              API_ENDPOINTS.MUSIC,
              categoryPagination
            );
            updateCategoryMusics(
              id,
              res.data.results,
              categoryPagination.page,
              res.data.next,
              res.data.previous
            );
            return res.data;
          },
          enabled: true,
        };
      })
    : [];
});

const musicsQueries = useQueries({
  queries,
});

const safeMusicsData = computed(() =>
  musicsQueries.value.map(
    (query) =>
      query.data ?? { count: 0, next: null, previous: null, results: [] }
  )
);

const handleMusicSelect = (selectedMusic: any, categoryIndex: number) => {
  const categoryMusics = safeMusicsData.value[categoryIndex].results;
  setPlaylistFromCategory(selectedMusic, categoryMusics);
};
</script>

<template>
  <div
    class="flex flex-col gap-4 w-full max-h-full"
    :class="[!isEmptyObject(activeMusic) ? 'pb-[40px]' : 'pb-0']"
  >
    <template v-for="category in musicsCategoriesData">
      <CategoryTitle
        :icon="ChevronRight"
        class="!text-base"
        icon-pos="end"
        :title="category.name"
        :href="`musics/${category.id}`"
      />
      <div class="pb-4">
        <MusicsCarusel
          :data="categoryMusicsData[category.id]?.musics || []"
          :next="categoryMusicsData[category.id]?.nextPage ? 'next' : null"
          :previous="
            categoryMusicsData[category.id]?.previousPage ? 'prev' : null
          "
          :category-id="category.id"
          @music-selected="handleMusicSelect($event, category.id)"
        />
      </div>
    </template>
  </div>
</template>
