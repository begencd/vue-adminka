<script setup lang="ts">
import Button from "@/components/app/Button.vue";
import MusicPlayerModal from "@/components/modals/MusicPlayerModal.vue";
import { useGetMusicsQuery } from "@/queries/useMusicsQueries";
import { useModalStore, useMusicsStore } from "@/stores";
import type { Music, MusicsResponse } from "@/types/ResponseTypes";
import { ChevronLeft } from "lucide-vue-next";
import { onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useInfiniteScroll, useWindowSize } from "@vueuse/core";
import { storeToRefs } from "pinia";

const route = useRoute();
const router = useRouter();
const categoryId = route.params.categoryid as string;
const selectedCategory = ref<any>(null);
const scrollElement = ref<HTMLElement | null>(null);

const {
  setActiveMusic,
  togglePlay,
  setMusicPaginationData,
  setPlaylistFromCategory,
  toggleMiniMusicPlayer,
} = useMusicsStore();

const { musicPaginationData, isPlaying, isActiveMiniMusicPlayer, playlist } =
  storeToRefs(useMusicsStore());

const { openModal } = useModalStore();
const { width } = useWindowSize();

const { data: musicsData, isLoading } = useGetMusicsQuery({
  ...musicPaginationData.value,
  categories: categoryId,
});

const findCategoryById = (id: string) => {
  const idNumber = Number(id);
  if (!musicsData.value?.results) return;

  const allCategories = musicsData.value.results.flatMap(
    (music) => music.categories
  );
  const foundCategory = allCategories.find(
    (category) => category.id === idNumber
  );
  selectedCategory.value = foundCategory || null;
};

const combinedMusics = ref<Music[]>([]);

watch(
  () => musicsData.value,
  (newData: MusicsResponse | undefined) => {
    if (newData && categoryId) {
      findCategoryById(categoryId);
      if (newData.results) {
        if (musicPaginationData.value.page === 1) {
          combinedMusics.value = newData.results;
        } else {
          const currentMusics = combinedMusics.value || [];
          const newMusics = newData.results.filter(
            (newMusic) =>
              !currentMusics.some((music) => music.id === newMusic.id)
          );
          combinedMusics.value = [...currentMusics, ...newMusics];
        }
        playlist.value = combinedMusics.value.filter(
          (music) => music && music.audio && typeof music.audio === "string"
        );
      }
    }
  },
  { immediate: true }
);

useInfiniteScroll(
  scrollElement,
  async () => {
    if (isLoading.value || !musicsData.value?.next) return;
    setMusicPaginationData({
      ...musicPaginationData.value,
      page: (musicPaginationData.value.page || 1) + 1,
    });
  },
  { distance: 100 }
);

onMounted(() => {
  if (categoryId && musicsData.value) {
    findCategoryById(categoryId);
  }
});

const selectMusic = (music: Music) => {
  if (!music || !music.audio || typeof music.audio !== "string") {
    console.error("Geçersiz müzik verisi:", music);
    return;
  }

  setActiveMusic(music);
  setPlaylistFromCategory(music, combinedMusics.value);

  if (width.value <= 768) {
    openModal(MusicPlayerModal, {
      modalId: `music-player-${music.id}-${Date.now()}`,
      isWrapper: false,
    });
    if (isActiveMiniMusicPlayer.value) {
      toggleMiniMusicPlayer(false);
    }
  } else {
    toggleMiniMusicPlayer(true);
  }

  if (!isPlaying.value) {
    togglePlay();
  }
};

const goMusicPage = () => {
  router.push({ path: "/musics" });
};
</script>

<template>
  <div class="flex flex-col gap-4 max-h-full relative" ref="scrollElement">
    <div class="flex items-center relative">
      <Button :icon="ChevronLeft" class="cursor-pointer" @click="goMusicPage" />
      <span class="text-lg font-semibold absolute w-full text-center z-[-1]">{{
        selectedCategory?.name
      }}</span>
    </div>
    <div class="flex flex-col gap-2 py-2 max-h-full overflow-y-auto">
      <div
        v-for="music in combinedMusics"
        :key="music.id"
        class="flex items-start gap-2 cursor-pointer"
        @click="selectMusic(music)"
      >
        <div class="w-[60px] h-[60px] rounded-lg">
          <img
            :src="music.cover"
            alt="Albüm kapağı"
            class="w-full h-full object-cover rounded-lg"
          />
        </div>
        <div class="flex flex-col gap-1">
          <h4 class="text-sm">{{ music.name }}</h4>
          <span class="text-gray-500 text-xs">{{ music.artist[0].name }}</span>
        </div>
      </div>
      <div v-if="isLoading" class="flex justify-center">
        <Loading />
      </div>
    </div>
  </div>
</template>
