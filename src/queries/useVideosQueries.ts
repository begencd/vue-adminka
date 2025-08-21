import { getData } from "@/api/crudApi";
import { API_ENDPOINTS } from "@/api/endPoints";
import type {
  Category,
  MoviesResponse,
  VideosResponse,
} from "@/types/ResponseTypes";
import type { IVideosStateTypes } from "@/types/StoreTypes";
import { useQuery } from "@tanstack/vue-query";
import type { Ref } from "vue";

export const useGetVideosQuery = (
  data: Ref<IVideosStateTypes["videosPaginationData"]>
) => {
  return useQuery<VideosResponse>({
    queryKey: ["videos", data],
    queryFn: async () => {
      const res = await getData<VideosResponse>(
        API_ENDPOINTS.VIDEO,
        data.value
      );
      return res.data;
    },
  });
};

export const useGetVideoCategoriesQuery = (enabled: boolean) => {
  return useQuery<Category[]>({
    queryKey: ["videoCategories"],
    queryFn: async () => {
      const res = await getData<Category[]>(API_ENDPOINTS.VIDEO_CATEGORIES);
      return res.data;
    },
    enabled,
  });
};

export const useGetKidsQuery = (
  data: Ref<IVideosStateTypes["videosPaginationData"]>
) => {
  return useQuery<MoviesResponse>({
    queryKey: ["kids", data],
    queryFn: async () => {
      const res = await getData<MoviesResponse>(API_ENDPOINTS.KIDS, data.value);
      return res.data;
    },
  });
};
