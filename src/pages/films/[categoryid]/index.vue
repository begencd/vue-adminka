<script setup lang="ts">
import Card from "@/components/cards/Card.vue";
import Button from "@/components/app/Button.vue";
import Loading from "@/components/app/Loading.vue";
import { useGetMoviesQuery } from "@/queries/useFilmsQueries";
import { useFilmsStore } from "@/stores";
import { ChevronLeft } from "lucide-vue-next";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref, watch } from "vue";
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

const { setMoviesPaginationData, appendMoviesList, resetMoviesList } =
  useFilmsStore();
const { moviesPaginationData, moviesList } = storeToRefs(useFilmsStore());

const { data: moviesData } = useGetMoviesQuery(moviesPaginationData);

const findCategoryById = (id: string) => {
  const idNumber = Number(id);
  if (!moviesData.value?.results) return;

  const allCategories = moviesData.value.results.flatMap(
    (movie) => movie.categories
  );
  const foundCategory = allCategories.find(
    (category) => category.id === idNumber
  );
  selectedCategory.value = foundCategory || { name: t("all") };
};

watch(
  () => moviesData.value,
  (newData) => {
    if (newData) {
      if (moviesPaginationData.value.page === 1) resetMoviesList();
      appendMoviesList(newData.results);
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

    setMoviesPaginationData({
      page: 1,
      categories: isNumeric(id) ? id : undefined,
    });

    if (!isNumeric(id)) selectedCategory.value = { name: t("all") };
  },
  { immediate: true }
);

onMounted(() => {
  if (categoryid.value && moviesData.value && isNumeric(categoryid.value)) {
    findCategoryById(categoryid.value);
  }
});

useInfiniteScroll({
  element: scrollContainer,
  offset: 100,
  disabled: isFetching,
  callback: () => {
    if (moviesData.value?.next !== null) {
      if (isFetching.value) return;

      isFetching.value = true;

      setMoviesPaginationData({
        ...moviesPaginationData.value,
        page: moviesPaginationData.value.page + 1,
      });

      setTimeout(() => {
        isFetching.value = false;
      }, 800);
    }
  },
});

onUnmounted(() => {
  setMoviesPaginationData({
    ...moviesPaginationData.value,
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
          @click="$router.push({ name: 'Films' })"
        />
      </div>
    </div>

    <div
      ref="scrollContainer"
      class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 h-full gap-6 overflow-y-auto my-4 pr-2"
    >
      <Card
        v-for="movie in moviesList"
        :key="movie.id"
        class="basis-[calc(50%-16px)] aspect-[9/16]"
        :img-url="movie.thumbnail"
        :title="movie.name"
        :movie-url="movie.video"
        type="film"
      />
      <div v-if="isFetching" class="w-full flex justify-center mt-4">
        <Loading />
      </div>
    </div>
  </div>
</template>
