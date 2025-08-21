<script lang="ts" setup>
import { useFilmsStore, useModalStore } from "@/stores";
import FilmModal from "@/components/modals/FilmModal.vue";
import type { Component } from "vue";
import { CircleGauge, Clock, Plane, PlaneTakeoff } from "lucide-vue-next";
import { formatDate } from "@/utils/helper";
import type { Movie } from "@/types/ResponseTypes";

const props = defineProps<{
  type: "main" | "film";
  title?: string;
  content?: string;
  imgUrl: string;
  href?: string;
  icon?: Component;
  movieUrl?: string;
  pdfUrl?: string;
  other?: { [key: string]: any };
  movie?: Movie;
  isVideo?: boolean;
}>();
const { openModal } = useModalStore();
const { setActiveMovieUrl, setPlayerMovieData } = useFilmsStore();

const handleClick = (id: string) => {
  if (props.type !== "film") return;
  setActiveMovieUrl(props.movieUrl!);
  if (props.isVideo) {
    setPlayerMovieData({
      video: props.movieUrl!,
    });
  } else {
    setPlayerMovieData({
      video: props.movieUrl!,
      audios: props.movie?.audios!,
      subtitles: props.movie?.subtitles!,
    });
  }
  openModal(FilmModal, {
    modalId: id,
    isWrapper: false,
  });
};
</script>

<template>
  <RouterLink
    :to="href!"
    class="relative h-full block"
    v-if="type === 'main'"
    :class="[type === 'main' ? ' transition-transform' : '']"
  >
    <div class="w-full h-full">
      <img :src="imgUrl" class="w-full h-full object-cover rounded-lg" />
    </div>
    <div
      v-if="type === 'main'"
      class="absolute bottom-0 xs:bottom-2 lg:bottom-4 left-0 xs:left-2 lg:left-4 w-full p-2"
      :class="{
        'detail-content': other,
      }"
    >
      <h1
        class="flex items-center gap-2 text-lg xs:text-xl lg:text-2xl xl:text-4xl font-bold"
      >
        <component :is="icon" v-if="icon" /> <span>{{ title }}</span>
      </h1>
      <p
        class="text-xs xs:text-sm lg:text-base xl:text-lg font-medium mt-1 h-[38px] lg:h-[54px]"
      >
        {{ content }}
      </p>
    </div>
    <div
      v-if="type === 'main' && other"
      class="absolute right-0 top-2 w-full p-2 px-2 lg:px-4 flex flex-col gap-1"
    >
      <div
        class="flex lg:items-center justify-between gap-2 lg:flex-row md:flex-col xs:flex-row flex-col"
      >
        <div class="flex gap-1 items-center">
          <Clock :size="18" />
          <span class="text-base"> {{ formatDate(other?.time) }}</span>
        </div>
        <h3
          class="text-xl md:text-2xl font-semibold flex gap-1 items-center lg:text-right order-[-0] lg:order-1"
        >
          <Plane :size="18" />{{ other?.name }}
        </h3>
      </div>
      <p class="flex gap-1 items-center">
        <CircleGauge :size="16" />
        <span class="text-sm">{{ other?.speed }} km / h</span>
      </p>
      <p class="flex gap-1 items-center">
        <PlaneTakeoff :size="16" />
        <span class="text-sm">{{ other?.height }} m</span>
      </p>
    </div>
    <h2 class="text-sm text-balance mt-2" v-if="type !== 'main'">
      {{ title }}
    </h2>
  </RouterLink>
  <div
    @click="handleClick(imgUrl)"
    class="relative cursor-pointer group"
    v-else
  >
    <div class="w-full h-full">
      <img
        :src="imgUrl"
        class="w-full h-full rounded-lg object-cover group-hover:scale-105 transition-all"
      />
    </div>
    <h2 class="text-sm text-balance mt-2">{{ title }}</h2>
  </div>
</template>

<style lang="scss" scoped>
.detail-content {
  display: none;

  @media (min-width: 768px) {
    display: block;
  }
}
</style>
