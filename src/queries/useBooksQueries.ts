import { getData } from "@/api/crudApi";
import { API_ENDPOINTS } from "@/api/endPoints";
import type { BookCategory, BooksResponse } from "@/types/ResponseTypes";
import type { IBookStateTypes } from "@/types/StoreTypes";
import { useQuery } from "@tanstack/vue-query";
import type { Ref } from "vue";

export const useGetBooksQuery = (
  data: Ref<IBookStateTypes["booksPaginationData"]>
) => {
  return useQuery<BooksResponse>({
    queryKey: ["books", data],

    queryFn: async () => {
      const res = await getData<BooksResponse>(API_ENDPOINTS.BOOKS, data.value);
      return res.data;
    },
  });
};

export const useGetBooksCategoriesQuery = (enabled: boolean) => {
  return useQuery<BookCategory[]>({
    queryKey: ["bookCategories"],
    queryFn: async () => {
      const res = await getData<BookCategory[]>(API_ENDPOINTS.BOOK_CATEGORIES);
      return res.data;
    },
    enabled,
  });
};
