// 📁 stores/books.ts
import type { Book } from "@/types/ResponseTypes";
import type { IBookStateTypes } from "@/types/StoreTypes";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useBooksStore = defineStore("books", () => {
  const booksPaginationData = ref<IBookStateTypes["booksPaginationData"]>({
    page: 1,
  });

  const booksList = ref<IBookStateTypes["booksList"]>([]);

  const activeBookUrl = ref<IBookStateTypes["activeBookUrl"]>("");
  const activeCategory = ref<IBookStateTypes["activeCategory"]>("");
  const activeCategoryName = ref<IBookStateTypes["activeCategoryName"]>("All");

  const setBooksPaginationData = (
    data: IBookStateTypes["booksPaginationData"]
  ) => {
    booksPaginationData.value = data;
  };

  const appendBooksList = (newBooks: Book[]) => {
    booksList.value.push(...newBooks);
  };

  const resetBooksList = () => {
    booksList.value = [];
  };

  const setActiveBookUrl = (url: string) => {
    activeBookUrl.value = url;
  };

  const setActiveCategory = (name: string) => {
    activeCategory.value = name;
  };

  const setActiveCategoryName = (name: string) => {
    activeCategoryName.value = name;
  };

  return {
    booksPaginationData,
    booksList,
    activeBookUrl,
    activeCategory,
    activeCategoryName,
    setBooksPaginationData,
    appendBooksList,
    resetBooksList,
    setActiveBookUrl,
    setActiveCategory,
    setActiveCategoryName,
  };
});
