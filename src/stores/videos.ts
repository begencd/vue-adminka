import type { Video } from "@/types/ResponseTypes";
import type { IVideosStateTypes } from "@/types/StoreTypes";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useVideosStore = defineStore(
  "videos",
  () => {
    const videosPaginationData = ref<IVideosStateTypes["videosPaginationData"]>(
      {
        page: 1,
      }
    );
    const activeVideoUrl = ref<IVideosStateTypes["activeVideoUrl"]>("");

    const activeCategory = ref<IVideosStateTypes["activeCategory"]>("");
    const activeCategoryName =
      ref<IVideosStateTypes["activeCategoryName"]>("All");

    const setActiveCategoryName = (name: string) => {
      activeCategoryName.value = name;
    };

    const videosList = ref<IVideosStateTypes["videosList"]>([]);

    const setActiveCategory = (name: string) => {
      activeCategory.value = name;
    };

    const setVideosPaginationData = (
      data: IVideosStateTypes["videosPaginationData"]
    ) => {
      videosPaginationData.value = data;
    };

    const setActiveVideoUrl = (url: string) => {
      activeVideoUrl.value = url;
    };
    const appendVideosList = (newVideos: Video[]) => {
      videosList.value.push(...newVideos);
    };

    const resetVideosList = () => {
      videosList.value = [];
    };

    return {
      videosPaginationData,
      activeVideoUrl,
      activeCategory,
      activeCategoryName,
      videosList,
      setActiveCategoryName,
      setActiveCategory,
      setActiveVideoUrl,
      setVideosPaginationData,
      appendVideosList,
      resetVideosList,
    };
  },
  {
    persist: {
      storage: localStorage,
      pick: ["activeCategory", "activeCategoryName", "videosPaginationData"],
    },
  }
);
