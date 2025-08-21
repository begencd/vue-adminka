import { i18n } from "@/i18n";
import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

const getCurrentLanguage = (): string => {
  return i18n.global.locale.value || "tk";
};

const axiosClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const language = getCurrentLanguage();

    config.headers["Accept-Language"] = language;

    return config;
  },
  (error: AxiosError): Promise<AxiosError> => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => {
    return response;
  },
  (error: AxiosError): Promise<AxiosError> => {
    return Promise.reject(error);
  }
);

export default axiosClient;
