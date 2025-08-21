<script setup lang="ts">
import { Zoom, Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import "swiper/css/zoom";
import "swiper/css/pagination";
import type { Banner } from "@/types/ResponseTypes";

const props = defineProps<{
  data: Banner[];
}>();
</script>

<template>
  <div class="relative">
    <Swiper
      :modules="[Zoom, Autoplay, Pagination]"
      :pagination="{
        clickable: true,
      }"
      :loop="true"
      :slides-per-view="1"
      :space-between="30"
      className="relative"
      :allowTouchMove="false"
      :zoom="true"
      :autoplay="{
        delay: 2500,
        disableOnInteraction: false,
      }"
    >
      <SwiperSlide v-for="banner in props.data" :key="banner.id">
        <div class="relative">
          <RouterLink to="/films" class="w-full">
            <img class="w-full h-auto rounded-xl" :src="banner.image" alt="" />
            <div
              class="absolute bottom-0 left-0 bg-dark-primary/10 w-full p-2 pb-6"
            >
              <div class="w-[80%] mx-auto flex flex-col gap-1">
                <h1 class="text-xl text-center font-semibold">
                  {{ banner.title }}
                </h1>
                <p class="text-xs text-center line-clamp-2">
                  {{ banner.description }}
                </p>
              </div>
            </div>
          </RouterLink>
        </div>
      </SwiperSlide>
    </Swiper>
  </div>
</template>
