<script setup lang="ts">
import BookCard from "@/components/cards/BookCard.vue";
import Button from "@/components/app/Button.vue";
import { useGetBooksQuery } from "@/queries/useBooksQueries";
import { useBooksStore } from "@/stores";
import { ChevronLeft } from "lucide-vue-next";
import { onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import { useI18n } from "vue-i18n";
import { isNumeric } from "@/utils/helper";
import { useInfiniteScroll } from "@/composables/useInfiniteScroll";

const route = useRoute();
const categoryid = ref(route.params.categoryid as string);
const selectedCategory = ref<any>(null);
const { setBooksPaginationData, appendBooksList, resetBooksList } =
  useBooksStore();
const { booksPaginationData, booksList } = storeToRefs(useBooksStore());
const { t } = useI18n();

const scrollContainer = ref<HTMLElement | null>(null);
const isFetching = ref(false);

const { data: booksData } = useGetBooksQuery(booksPaginationData);

const findCategoryById = (id: string) => {
  const idNumber = Number(id);
  if (!booksData.value?.results) return;

  const allCategories = booksData.value.results.flatMap(
    (movie) => movie.categories
  );
  const foundCategory = allCategories.find(
    (category) => category.id === idNumber
  );
  selectedCategory.value = foundCategory || { name: t("all") };
};

watch(
  () => booksData.value,
  (newData) => {
    if (newData) {
      if (booksPaginationData.value.page === 1) resetBooksList();
      appendBooksList(newData.results);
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

    setBooksPaginationData({
      page: 1,
      categories: isNumeric(id) ? id : undefined,
    });

    if (!isNumeric(id)) selectedCategory.value = { name: t("all") };
  },
  { immediate: true }
);

onMounted(() => {
  if (categoryid.value && booksData.value && isNumeric(categoryid.value)) {
    findCategoryById(categoryid.value);
  }
});

useInfiniteScroll({
  element: scrollContainer,
  offset: 100,
  disabled: isFetching,
  callback: () => {
    if (booksData.value?.next !== null) {
      if (isFetching.value) return;

      isFetching.value = true;

      setBooksPaginationData({
        ...booksPaginationData.value,
        page: booksPaginationData.value.page + 1,
      });

      setTimeout(() => {
        isFetching.value = false;
      }, 800);
    }
  },
});

onUnmounted(() => {
  setBooksPaginationData({
    ...booksPaginationData.value,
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
          @click="$router.push({ name: 'Books' })"
        />
      </div>
    </div>
    <div
      ref="scrollContainer"
      class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 h-full gap-6 overflow-y-auto my-4 pr-2"
    >
      <BookCard
        v-for="book in booksList"
        :key="book.id"
        :title="book.name"
        class="basis-[calc(50%-16px)] aspect-[9/16]"
        :img-url="book.cover"
        :pdf-url="book.pdf"
      />

      <div v-if="isFetching" class="w-full flex justify-center mt-4">
        <Loading />
      </div>
    </div>
  </div>
</template>
