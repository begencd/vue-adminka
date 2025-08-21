import { getData } from "@/api/crudApi";
import { API_ENDPOINTS } from "@/api/endPoints";
import type { Banner, Category, MoviesResponse } from "@/types/ResponseTypes";
import type { IFilmStateTypes } from "@/types/StoreTypes";
import { useQuery } from "@tanstack/vue-query";
import type { Ref } from "vue";

export const useGetMoviesQuery = (
  data: Ref<IFilmStateTypes["moviesPaginationData"]>
) => {
  return useQuery<MoviesResponse>({
    queryKey: ["movies", data],
    queryFn: async () => {
      const res = await getData<MoviesResponse>(
        API_ENDPOINTS.MOVIES,
        data.value
      );
      return res.data;
    },
  });
};

export const useGetMovieCategoriesQuery = (enabled: boolean) => {
  return useQuery<Category[]>({
    queryKey: ["movieCategories"],
    queryFn: async () => {
      const res = await getData<Category[]>(API_ENDPOINTS.MOVIE_CATEGORIES);
      return res.data;
    },
    enabled,
  });
};

export const useGetBannersQuery = () => {
  return useQuery<Banner[]>({
    queryKey: ["banners"],
    queryFn: async () => {
      const res = await getData<Banner[]>(API_ENDPOINTS.BANNERS);
      return res.data;
    },
  });
};
