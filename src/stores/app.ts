import { loadLocale } from "@/i18n";
import type { IAppStateTypes } from "@/types/StoreTypes";
import { useWindowSize } from "@vueuse/core";
import { defineStore } from "pinia";
import { computed, ref } from "vue";

export const useAppStore = defineStore(
  "app",
  () => {
    const locale = ref<IAppStateTypes["locale"]>("ru");
    const searchQuery = ref<string>("");
    const scrollEl = ref<HTMLDivElement | null>(null);
    const { width } = useWindowSize();

    async function setLocale(newLocale: string) {
      if (locale.value !== newLocale) {
        await loadLocale(newLocale);
        locale.value = newLocale;
      }
    }

    const isMobile = computed(() => {
      return width.value < 768;
    });

    async function initializeLocale() {
      await loadLocale(locale.value);
    }

    const setSearchQuery = (query: string) => {
      searchQuery.value = query;
    };
    return {
      locale,
      initializeLocale,
      setLocale,
      isMobile,
      scrollEl,
      searchQuery,
      setSearchQuery,
    };
  },
  {
    persist: true,
  }
);
