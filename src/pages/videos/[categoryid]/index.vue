<script setup lang="ts">
import Card from "@/components/cards/Card.vue";
import Button from "@/components/app/Button.vue";
import Loading from "@/components/app/Loading.vue";
import { useGetVideosQuery } from "@/queries/useVideosQueries";
import { useVideosStore } from "@/stores";
import { ChevronLeft } from "lucide-vue-next";
import { storeToRefs } from "pinia";
import { ref, watch, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { isNumeric } from "@/utils/helper";
import { useInfiniteScroll } from "@/composables/useInfiniteScroll";

const route = useRoute();
const { t } = useI18n();

const categoryid = ref(route.params.categoryid as string);
const selectedCategory = ref<any>(null);
const isFetching = ref(false);
const scrollContainer = ref<HTMLElement | null>(null);

const { setVideosPaginationData, appendVideosList, resetVideosList } =
  useVideosStore();

const { videosPaginationData, videosList } = storeToRefs(useVideosStore());
const { data: videosData } = useGetVideosQuery(videosPaginationData);

const findCategoryById = (id: string) => {
  const idNumber = Number(id);
  if (!videosData.value?.results) return;

  const allCategories = videosData.value.results.flatMap(
    (video) => video.categories
  );
  const foundCategory = allCategories.find(
    (category) => category.id === idNumber
  );
  selectedCategory.value = foundCategory || { name: t("all") };
};

watch(
  () => videosData.value,
  (newData) => {
    if (newData) {
      if (videosPaginationData.value.page === 1) resetVideosList();
      appendVideosList(newData.results);
      if (categoryid.value && isNumeric(categoryid.value)) {
        findCategoryById(categoryid.value);
      }
    }
  },
  { immediate: true }
);

watch(
  () => route.params.categoryid,
  (newCategoryId) => {
    const id = (newCategoryId as string) || "";
    categoryid.value = id;

    setVideosPaginationData({
      page: 1,
      categories: isNumeric(id) ? id : undefined,
    });

    if (!isNumeric(id)) selectedCategory.value = { name: t("all") };
  },
  { immediate: true }
);

onMounted(() => {
  if (categoryid.value && videosData.value && isNumeric(categoryid.value)) {
    findCategoryById(categoryid.value);
  }
});

useInfiniteScroll({
  element: scrollContainer,
  offset: 100,
  disabled: isFetching,
  callback: () => {
    if (videosData.value?.next !== null) {
      if (isFetching.value) return;

      isFetching.value = true;

      setVideosPaginationData({
        ...videosPaginationData.value,
        page: videosPaginationData.value.page + 1,
      });

      setTimeout(() => {
        isFetching.value = false;
      }, 800);
    }
  },
});

onUnmounted(() => {
  setVideosPaginationData({
    ...videosPaginationData.value,
    page: 1,
  });
});
</script>

<template>
  <div class="flex flex-col gap-4 h-full">
    <div class="relative text-center leading-[36px]">
      <span class="text-lg font-semibold">{{ selectedCategory?.name }}</span>
      <div class="absolute left-0 top-0 z-[5]">
        <Button
          :icon="ChevronLeft"
          class="cursor-pointer"
          @click="$router.push({ name: 'Videos' })"
        />
      </div>
    </div>
    <div
      ref="scrollContainer"
      class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 h-full gap-6 overflow-y-auto my-4 pr-2"
    >
      <Card
        v-for="video in videosList"
        :key="video.id"
        class="basis-[calc(50%-16px)] aspect-video"
        :img-url="video.thumbnail"
        :title="video.title"
        :movie-url="video.video"
        type="film"
      />

      <div v-if="isFetching" class="w-full flex justify-center mt-4">
        <Loading />
      </div>
    </div>
  </div>
</template>
