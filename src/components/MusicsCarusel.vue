<script lang="ts" setup>
import { Swiper, SwiperSlide } from "swiper/vue";
import type { Music, MusicsResponse } from "@/types/ResponseTypes";
import "swiper/css";
import { computed, ref, watch } from "vue";
import { useModalStore, useMusicsStore } from "@/stores";
import MusicPlayerModal from "@/components/modals/MusicPlayerModal.vue";
import { useWindowSize } from "@vueuse/core";
import { storeToRefs } from "pinia";
import { debounce } from "@/utils/helper";

const props = defineProps<{
  data: MusicsResponse["results"];
  next: string | null;
  previous: string | null;
  categoryId: number;
}>();

const {
  setPlaylistFromCategory,
  toggleMiniMusicPlayer,
  setMusicsCategoriesPaginationData,
} = useMusicsStore();

const { isActiveMiniMusicPlayer, musicsCategoriesPaginationData } = storeToRefs(
  useMusicsStore()
);
const { openModal } = useModalStore();
const { width } = useWindowSize();

const hasFetchedMore = ref(false);
const activeSlideIndex = ref(0);
const hasFetchedPrevious = ref(false);

watch(
  () => props.data,
  () => {
    hasFetchedMore.value = false;
    hasFetchedPrevious.value = false;
  }
);

const groupedMusic = computed(() => {
  const result: MusicsResponse["results"][] = [];
  for (let i = 0; i < props.data.length; i += 3) {
    result.push(props.data.slice(i, i + 3));
  }
  return result;
});

const checkIfThreeItemsBeforeLast = (index: number) => {
  const totalSlides = groupedMusic.value.length;
  const isNearEnd = index >= totalSlides - 4;

  if (isNearEnd && !hasFetchedMore.value && props.next) {
    hasFetchedMore.value = true;
    setMusicsCategoriesPaginationData({
      ...musicsCategoriesPaginationData.value,
      [props.categoryId]: {
        ...musicsCategoriesPaginationData.value[props.categoryId],
        page: musicsCategoriesPaginationData.value[props.categoryId].page + 1,
      },
    });
  }
};

const checkIfAtStart = (index: number) => {
  const isAtStart = index === 0;

  if (isAtStart && !hasFetchedPrevious.value && props.previous) {
    hasFetchedPrevious.value = true;
    setMusicsCategoriesPaginationData({
      ...musicsCategoriesPaginationData.value,
      [props.categoryId]: {
        ...musicsCategoriesPaginationData.value[props.categoryId],
        page: musicsCategoriesPaginationData.value[props.categoryId].page - 1,
      },
    });
  }
};

const onSlideChange = (swiper: any) => {
  activeSlideIndex.value = swiper.activeIndex;
  checkIfThreeItemsBeforeLast(swiper.activeIndex);
  checkIfAtStart(swiper.activeIndex);
};

const emit = defineEmits(["music-selected"]);

const selectMusic = debounce((music: Music) => {
  if (!music || !music.audio || typeof music.audio !== "string") {
    console.error("Geçersiz müzik verisi:", music);
    return;
  }

  setPlaylistFromCategory(music, props.data);
  emit("music-selected", music);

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
}, 300);
</script>

<template>
  <swiper
    :space-between="30"
    :breakpoints="{
      0: { slidesPerView: 1, spaceBetween: 15 },
      768: { slidesPerView: 2, spaceBetween: 25 },
      1024: { slidesPerView: 3, spaceBetween: 30 },
      1280: { slidesPerView: 4, spaceBetween: 35 },
      1536: { slidesPerView: 5, spaceBetween: 40 },
    }"
    @slide-change="onSlideChange"
  >
    <swiper-slide v-for="(group, index) in groupedMusic" :key="index">
      <div class="flex flex-col gap-2">
        <div
          v-for="item in group"
          :key="item.id"
          class="flex items-start gap-2 cursor-pointer"
          @click="selectMusic(item)"
        >
          <div class="w-[60px] h-[60px] bg-dark-secondary rounded-lg">
            <img
              v-if="item.cover"
              :src="item.cover"
              alt="Music cover"
              class="w-full h-full object-cover rounded-lg"
            />
          </div>
          <div class="flex flex-col gap-1">
            <h4 class="text-sm">{{ item.name }}</h4>
            <span class="text-gray-500 text-xs">{{ item.artist[0].name }}</span>
          </div>
        </div>
      </div>
    </swiper-slide>
  </swiper>
</template>

<style scoped></style>
