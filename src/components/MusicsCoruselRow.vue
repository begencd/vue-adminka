<script lang="ts" setup>
import { Swiper, SwiperSlide } from "swiper/vue";

import "swiper/css";
</script>

<template>
  <swiper :slidesPerView="2.5" :spaceBetween="100">
    <swiper-slide v-for="i in 10" :key="i">
      <div class="flex flex-col gap-2">
        <div class="size-[150px] bg-gray-400 rounded-lg"></div>
        <div class="flex flex-col gap-1">
          <h2 class="text-sm">ТОП 50, Зарубежные Хиты</h2>
        </div>
      </div>
    </swiper-slide>
  </swiper>
</template>

<style scoped></style>
