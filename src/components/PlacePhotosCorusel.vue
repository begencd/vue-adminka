<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import "swiper/css/navigation";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import { ref, watch } from "vue";
import { Navigation } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper/types";
import { useGetPlacePhotosQuery } from "@/queries/useFlightQueries";
import { storeToRefs } from "pinia";
import { useFlightStore } from "@/stores";

const flightStore = useFlightStore();

const isEnd = ref<boolean>(false);
const isBeginning = ref<boolean>(true);
const isFetch = ref<boolean>(false);
const { placePhotos, placePhotosPaginationData } = storeToRefs(flightStore);
const { data: placePhotosData } = useGetPlacePhotosQuery(
  placePhotosPaginationData.value
);

const swiperSlideChange = (swiper: SwiperType) => {
  isBeginning.value = swiper.isBeginning;
  isEnd.value = swiper.isEnd;
  const slidesLeft = swiper.slides.length - swiper.activeIndex - 5;

  if (slidesLeft === 2) {
    isFetch.value = true;
    setTimeout(() => {
      isFetch.value = false;
    }, 1000);
  }
};

watch(
  () => isFetch.value,
  (val) => {
    if (val === true) {
      flightStore.setPlacePhotosPaginationData({
        ...(placePhotosPaginationData.value as any),
        page: placePhotosPaginationData.value.page + 1,
      });
    }
  }
);

watch(
  () => placePhotosData.value,
  (val) => {
    if (val) {
      flightStore.setPlacePhotos(val.results);
    }
  },
  { immediate: true, deep: true }
);

const sliderButtonClass =
  "z-50 absolute flex items-center justify-center border-none outline-none apparance-none top-[calc(12.5rem/2)] p-0 backdrop-blur-[15px] -translate-y-1/2 bg-bg-black/80 rounded-2xl cursor-pointer hover:bg-bg-black group-hover:opacity-100 group-hover:pointer-events-auto opacity-0 pointer-events-none transition-all min-[1920px]:size-15 min-[1440px]:size-14 lg:size-13 size-10";
</script>

<template>
  <!-- :autoplay="{
      delay: 2500,
      disableOnInteraction: false,
    }" -->
  <Swiper
    :modules="[Navigation]"
    :loop="true"
    :slidesPerView="5"
    :navigation="{
      nextEl: '.place-photos-button-next',
      prevEl: '.place-photos-button-prev',
    }"
    :space-between="30"
    class="relative group"
    @slide-change="swiperSlideChange"
    :breakpoints="{
      0: {
        slidesPerView: 2,
        spaceBetween: 20,
      },
      400: {
        slidesPerView: 2,
        spaceBetween: 20,
      },
      600: {
        slidesPerView: 3,
        spaceBetween: 20,
      },
      1250: {
        slidesPerView: 4,
        spaceBetween: 20,
      },
      1600: {
        slidesPerView: 5,
        spaceBetween: 20,
      },
    }"
  >
    <SwiperSlide v-for="photo in placePhotos" :key="photo.id" class="">
      <div className="w-full h-full max-h-[12.5rem]">
        <img
          :src="photo.photo"
          alt=""
          class="rounded-[0.625rem] w-full h-full"
        />
      </div>
    </SwiperSlide>

    <button
      class="lg:left-12 left-10 group place-photos-button-prev"
      :class="[{ hidden: isBeginning }, `${sliderButtonClass}`]"
    >
      <ChevronLeft
        class="w-6 text-text/ group-hover:opacity-100 opacity-70 transition-opacity"
      />
    </button>

    <button
      class="lg:right-12 right-10 group place-photos-button-next"
      :class="[{ hidden: isEnd }, `${sliderButtonClass}`]"
    >
      <ChevronRight
        class="w-6 text-text group-hover:opacity-100 opacity-70 transition-opacity"
      />
    </button>
  </Swiper>
</template>
