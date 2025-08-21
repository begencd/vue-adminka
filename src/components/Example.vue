<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import * as Cesium from "cesium";
import { useFlightStore } from "@/stores/flight";
import { useGetFlightPathQuery } from "@/queries/useFlightQueries";
import { storeToRefs } from "pinia";

Cesium.Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_TOKEN;

const cesiumContainer = ref<HTMLElement | null>(null);
let viewer: Cesium.Viewer | null = null;

const flightStore = useFlightStore();
const { currentPosition } = storeToRefs(flightStore);
const { data: flightData, isLoading } = useGetFlightPathQuery();

const modelUrl = "/airbus.glb";
const modelHeight = 5000.0;

function createModel() {
  if (!viewer || !currentPosition.value) return;

  viewer.entities.removeAll();

  const position = Cesium.Cartesian3.fromDegrees(
    // Number(currentPosition.value.lon),
    // Number(currentPosition.value.lat),
    58.38, // Aşkabat boylam (E)
    37.95,
    modelHeight
  );
  const heading = Cesium.Math.toRadians(
    // Number(currentPosition.value.hdg) || 135
    135
  );
  const orientation = Cesium.Transforms.headingPitchRollQuaternion(
    position,
    new Cesium.HeadingPitchRoll(heading, 0, 0)
  );

  const entity = viewer.entities.add({
    name: "Aircraft",
    position,
    orientation,
    model: {
      uri: modelUrl,
      minimumPixelSize: 128,
      maximumScale: 20000,
    },
  });
  viewer.trackedEntity = entity;
}

onMounted(() => {
  if (!cesiumContainer.value) return;

  viewer = new Cesium.Viewer(cesiumContainer.value, {
    baseLayer: new Cesium.ImageryLayer(
      new Cesium.OpenStreetMapImageryProvider({
        url: "https://tile.openstreetmap.org/",
      })
    ),
    infoBox: false,
    selectionIndicator: false,
    shouldAnimate: true,
  });

  viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(0, 0, 20000000),
    orientation: {
      heading: Cesium.Math.toRadians(0.0),
      pitch: Cesium.Math.toRadians(-90.0),
      roll: 0.0,
    },
  });
  // viewer.camera.flyTo({
  //   destination: Cesium.Cartesian3.fromDegrees(
  //     58.38, // Aşkabat boylam
  //     37.95, // Aşkabat enlem
  //     modelHeight + 500 // Uçaktan 500 metre yukarıda
  //   ),
  //   orientation: {
  //     heading: Cesium.Math.toRadians(0.0), // Kuzeye bak
  //     pitch: Cesium.Math.toRadians(-45.0), // 45 derece eğim
  //     roll: 0.0,
  //   },
  //   duration: 2, // Animasyon süresi
  // });

  createModel();
});

watch(flightData, (newFlightData) => {
  if (newFlightData) {
    flightStore.setCurrentPosition(newFlightData);
    createModel();
  }
});

onUnmounted(() => {
  if (viewer) {
    viewer.destroy();
    viewer = null;
  }
});
</script>

<template>
  <div class="relative w-full h-full">
    <div
      v-if="isLoading"
      class="absolute inset-0 flex items-center justify-center"
    >
      Loading flight data...
    </div>
    <div ref="cesiumContainer" class="w-full h-full"></div>
  </div>
</template>
