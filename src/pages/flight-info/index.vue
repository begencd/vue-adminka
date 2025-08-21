<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import { storeToRefs } from "pinia";
import { useFlightStore } from "@/stores/flight";
import PlacePhotosCorusel from "@/components/PlacePhotosCorusel.vue";
import Container from "@/components/app/Container.vue";
const FlightMap = defineAsyncComponent(
  () => import("@/components/FlightMap.vue")
);

const { currentPosition } = storeToRefs(useFlightStore());
</script>

<template>
  <div class="flex-col flex gap-2 h-full">
    <div class="flex flex-row gap-4 items-center p-2">
      <span
        ><b>{{ $t("flightInfoPage.planeName") }}</b
        >: {{ currentPosition!?.flight }}
      </span>
      <span
        ><b>{{ $t("flightInfoPage.planeSpeed") }}</b
        >: {{ currentPosition!?.spd }} km/h</span
      >
      <span
        ><b>{{ $t("flightInfoPage.planeHeight") }}</b
        >: {{ currentPosition!?.hdg }}m</span
      >
    </div>
    <FlightMap class="!h-[calc(100%-248px)]" />
    <div class="h-[12.5rem] max-h-[12.5rem] w-full">
      <Container>
        <PlacePhotosCorusel />
      </Container>
    </div>
  </div>
</template>
