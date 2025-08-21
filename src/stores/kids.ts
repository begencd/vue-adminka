import type { MoviesResponse } from "@/types/ResponseTypes";
import type { IKidsStateTypes } from "@/types/StoreTypes";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useKidsStore = defineStore("kids", () => {
  const kidsPaginationData = ref<IKidsStateTypes["moviesPaginationData"]>({
    page: 1,
  });
  const activeMovieUrl = ref<IKidsStateTypes["activeMovieUrl"]>("");
  const kidsData = ref<Partial<IKidsStateTypes["kidsData"]>>({});

  const setKidsPaginationData = (
    data: IKidsStateTypes["moviesPaginationData"]
  ) => {
    kidsPaginationData.value = data;
  };

  const setActiveMovieUrl = (url: string) => {
    activeMovieUrl.value = url;
  };

  const setKidsData = (data: MoviesResponse) => {
    kidsData.value = data;
  };
  return {
    kidsPaginationData,
    activeMovieUrl,
    kidsData,
    setKidsData,
    setActiveMovieUrl,
    setKidsPaginationData,
  };
});
