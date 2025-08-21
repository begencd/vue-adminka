import type { AxiosResponse } from "axios";
import axiosClient from "./axiosClient";
import { getQueryURL, removeUndefinedValues } from "@/utils/helper";

export const getData = async <T>(
  url: string,
  data?: Record<string, any>,
  id: number | false = 0
): Promise<AxiosResponse<T>> => {
  if (id === 0 || id === false) {
    return await axiosClient.get<T>(getQueryURL(url, data));
  } else {
    return await axiosClient.get<T>(`${url}${id}/`);
  }
};

export const postData = async <T>(
  url: string,
  data: Record<string, any>
): Promise<AxiosResponse<T>> => {
  return await axiosClient.post<T>(url, removeUndefinedValues(data));
};

export const putData = async <T>(
  url: string,
  data: Record<string, any>,
  id: number
): Promise<AxiosResponse<T>> => {
  return await axiosClient.put<T>(`${url}${id}/`, removeUndefinedValues(data));
};

export const patchData = async <T>(
  url: string,
  data: Record<string, any>,
  id: number
): Promise<AxiosResponse<T>> => {
  return await axiosClient.patch<T>(
    `${url}${id}/`,
    removeUndefinedValues(data)
  );
};

export const deleteData = async <T>(
  url: string,
  id: number
): Promise<AxiosResponse<T>> => {
  return await axiosClient.delete<T>(`${url}${id}/`);
};
