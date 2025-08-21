import type { Movie, MovieAudio, SubTitle } from "@/types/ResponseTypes";
import type { IFilmStateTypes } from "@/types/StoreTypes";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useFilmsStore = defineStore(
  "films",
  () => {
    const moviesPaginationData = ref<IFilmStateTypes["moviesPaginationData"]>({
      page: 1,
    });
    const activeMovieUrl = ref<IFilmStateTypes["activeMovieUrl"]>("");
    const activeCategory = ref<IFilmStateTypes["activeCategory"]>("");
    const activeCategoryName =
      ref<IFilmStateTypes["activeCategoryName"]>("All");

    const moviesList = ref<IFilmStateTypes["moviesList"]>([]);

    const playerMovieData = ref<
      Partial<{
        video: string;
        audios: MovieAudio[];
        subtitles: SubTitle[];
      }>
    >({});

    const setActiveCategory = (category: string | null) => {
      activeCategory.value = category;
    };

    const setActiveCategoryName = (name: string | null) => {
      activeCategoryName.value = name;
    };

    const setMoviesPaginationData = (
      data: IFilmStateTypes["moviesPaginationData"]
    ) => {
      moviesPaginationData.value = data;
    };

    const setActiveMovieUrl = (url: string) => {
      activeMovieUrl.value = url;
    };

    const appendMoviesList = (newfilms: Movie[]) => {
      moviesList.value.push(...newfilms);
    };

    const resetMoviesList = () => {
      moviesList.value = [];
    };

    const setPlayerMovieData = (data: {
      video: string;
      audios?: MovieAudio[];
      subtitles?: SubTitle[];
    }) => {
      playerMovieData.value = data;
    };

    return {
      moviesPaginationData,
      activeMovieUrl,
      activeCategory,
      activeCategoryName,
      playerMovieData,
      setActiveCategoryName,
      setActiveMovieUrl,
      setMoviesPaginationData,
      setActiveCategory,
      setPlayerMovieData,
      appendMoviesList,
      resetMoviesList,
      moviesList,
    };
  },
  {
    persist: {
      storage: localStorage,
      pick: ["activeCategory", "activeCategoryName", "moviesPaginationData"],
    },
  }
);
