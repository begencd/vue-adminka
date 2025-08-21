<script lang="ts" setup>
import {
  useAppStore,
  useModalStore,
  useFilmsStore,
  useBooksStore,
  useKidsStore,
  useVideosStore,
  useMusicsStore,
} from "@/stores";
import { XIcon, Search, SearchCheck, X } from "lucide-vue-next";
import Button from "../app/Button.vue";
import { computed, onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter } from "vue-router";

const props = defineProps<{
  modalId: string;
}>();
const route = useRoute();
const router = useRouter();
const inputRef = ref<HTMLInputElement | null>(null);

const { closeModal } = useModalStore();
const appStore = useAppStore();
const filmStore = useFilmsStore();
const bookStore = useBooksStore();
const kidsStore = useKidsStore();
const videoStore = useVideosStore();
const musicStore = useMusicsStore();

const { setSearchQuery } = appStore;
const { setMoviesPaginationData, setActiveCategory: setActiveFilm } = filmStore;
const { setBooksPaginationData, setActiveCategory: setActiveBook } = bookStore;
const { setKidsPaginationData } = kidsStore;
const { setVideosPaginationData, setActiveCategory: setActiveVideo } =
  videoStore;
const { setMusicPaginationData } = musicStore;

const { searchQuery } = storeToRefs(appStore);

onMounted(() => {
  inputRef.value?.focus();
});

const isActivePage = computed(() => {
  const routeName = route.fullPath?.split("/")[1];
  if (route.fullPath.includes("books")) {
    return routeName;
  } else if (route.fullPath.includes("films")) {
    return routeName;
  } else if (route.fullPath.includes("musics")) {
    return routeName;
  } else if (route.fullPath.includes("videos")) {
    return routeName;
  } else if (route.fullPath.includes("kids")) {
    return routeName;
  }
});

const Searching = () => {
  if (searchQuery.value.length > 0) {
    router.push({
      path: `/${isActivePage.value}`,
      query: { q: searchQuery.value },
    });
    if (isActivePage.value === "musics") {
      setMusicPaginationData({
        page: 1,
        search: searchQuery.value,
      });
    } else if (isActivePage.value === "films") {
      setActiveFilm("");
      setMoviesPaginationData({
        page: 1,
        search: searchQuery.value,
      });
    } else if (isActivePage.value === "books") {
      setActiveBook("");
      setBooksPaginationData({
        page: 1,
        search: searchQuery.value,
      });
    } else if (isActivePage.value === "videos") {
      setActiveVideo("");
      setVideosPaginationData({
        page: 1,
        search: searchQuery.value,
      });
    } else if (isActivePage.value === "kids") {
      setKidsPaginationData({
        page: 1,
        search: searchQuery.value,
      });
    }
  }
};
</script>

<template>
  <div class="my-20 w-[30%] mx-auto relative">
    <div
      class="relative flex flex-col gap-2 bg-dark-modal-bg rounded-lg shadow-lg p-4 w-full"
    >
      <div class="flex items-center gap-2">
        <div
          class="flex items-center gap-2 w-full px-2 h-10 py-1 group hover:bg-dark-secondary focus:bg-dark-secondary focus-within:bg-dark-secondary rounded-lg transition-all border hover:border-white/20 focus:border-white/20 focus-within:border-white/20 border-transparent"
        >
          <span class="px-1"> <Search class="size-4" /></span>
          <input
            ref="inputRef"
            type="text"
            v-model="searchQuery"
            class="border-none h-9 outline-none w-full text-sm"
            placeholder="Search..."
            @keyup.enter="Searching"
          />
          <span
            class="rounded-full bg-dark-primary/50 p-2"
            v-if="searchQuery.length > 0"
            @click="setSearchQuery('')"
          >
            <X class="size-3"
          /></span>
        </div>
        <Button :icon="SearchCheck" :transparent="false" @click="Searching" />
      </div>
    </div>
    <div class="absolute right-0 -top-12">
      <Button
        :icon="XIcon"
        class="!bg-dark-modal-bg hover:!bg-dark-modal-bg/80"
        @click="closeModal(props.modalId)"
      />
    </div>
  </div>
</template>
