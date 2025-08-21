<script lang="ts" setup>
import BookCard from "@/components/cards/BookCard.vue";
import CategoryTitle from "@/components/CategoryTitle.vue";
import { useGetBooksQuery } from "@/queries/useBooksQueries";
import { useBooksStore } from "@/stores/books";
import { Flame } from "lucide-vue-next";
import { storeToRefs } from "pinia";
import { onUnmounted, ref, watch } from "vue";
import { useInfiniteScroll } from "@vueuse/core";

const scrollElement = ref<HTMLElement | null>(null);
const booksStore = useBooksStore();
const { booksPaginationData, activeCategoryName, booksList } =
  storeToRefs(booksStore);
const { appendBooksList, resetBooksList } = booksStore;

const { data: booksResData, isLoading } = useGetBooksQuery(booksPaginationData);

watch(
  booksResData,
  (newData) => {
    if (newData) {
      if (booksPaginationData.value.page === 1) resetBooksList();
      const newBooks = newData.results || [];
      appendBooksList(newBooks);
    }
  },
  { immediate: true }
);

useInfiniteScroll(
  scrollElement,
  async () => {
    if (isLoading.value || !booksResData.value?.next) return;
    booksStore.setBooksPaginationData({
      ...booksPaginationData.value,
      page: (booksPaginationData.value.page || 1) + 1,
    });
  },
  { distance: 100 }
);

onUnmounted(() => {
  booksStore.setBooksPaginationData({
    ...booksPaginationData.value,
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
    <div
      class="grid grid-cols-2 xs:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 2xl:grid-cols-8 gap-6"
    >
      <BookCard
        v-for="book in booksList"
        :key="book.id"
        :title="book.name"
        :img-url="book.cover"
        :pdf-url="book.pdf"
        class="aspect-[1/1.5]"
        :created-date="book.created_at"
      />
    </div>
    <div v-if="isLoading" class="flex justify-center items-center">
      <Loading />
    </div>
  </div>
</template>
