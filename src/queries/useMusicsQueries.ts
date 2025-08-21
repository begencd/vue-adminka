import { getData } from "@/api/crudApi";
import { API_ENDPOINTS } from "@/api/endPoints";
import type { Category, MusicsResponse } from "@/types/ResponseTypes";
import type { IMusicStateTypes } from "@/types/StoreTypes";
import { useQuery } from "@tanstack/vue-query";

export const useGetMusicsQuery = (
  data:
    | IMusicStateTypes["musicsPaginationData"]
    | IMusicStateTypes["musicPaginationData"]
) => {
  return useQuery<MusicsResponse>({
    queryKey: ["musics"],
    queryFn: async () => {
      const res = await getData<MusicsResponse>(API_ENDPOINTS.MUSIC, data);
      return res.data;
    },
  });
};

export const useGetMusicCategoriesQuery = (data: {
  enabled: boolean;
  value: { home: boolean };
}) => {
  return useQuery<Category[]>({
    queryKey: ["musicCategories", data.enabled],
    queryFn: async () => {
      const res = await getData<Category[]>(
        API_ENDPOINTS.MUSIC_CATEGORIES,
        data.value
      );
      return res.data;
    },
    enabled: data.enabled,
  });
};
