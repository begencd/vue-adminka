<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import * as Cesium from "cesium";
import { useFlightStore } from "@/stores/flight";
import { storeToRefs } from "pinia";

Cesium.Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_TOKEN;

const cesiumContainer = ref<HTMLElement | null>(null);
let viewer: Cesium.Viewer | null = null;
let aircraftEntity: Cesium.Entity | null = null;

const flightStore = useFlightStore();
const { currentPosition } = storeToRefs(flightStore);

const modelUrl = "/3d-model_out_v038.glb";
const modelHeight = 5000.0;

const initializeAircraft = (positionData: typeof currentPosition.value) => {
  if (!viewer || !positionData || aircraftEntity) return;

  const position = Cesium.Cartesian3.fromDegrees(
    Number(positionData.lon) || 58.38,
    Number(positionData.lat) || 37.95,
    modelHeight
  );

  // Heading değerini al ve düzeltme yap
  const headingDegrees = Number(positionData.hdg) || 135;
  const correctedHeading = Cesium.Math.toRadians(headingDegrees + -160);
  const orientation = Cesium.Transforms.headingPitchRollQuaternion(
    position,
    new Cesium.HeadingPitchRoll(correctedHeading, 0, 0)
  );

  aircraftEntity = viewer.entities.add({
    name: "Aircraft",
    position,
    orientation,
    model: {
      uri: modelUrl,
      minimumPixelSize: 128,
      maximumScale: 20000,
    },
  });

  viewer.trackedEntity = aircraftEntity;
};

// Uçağın pozisyonunu güncelle
const updateAircraftPosition = (positionData: typeof currentPosition.value) => {
  if (!viewer || !aircraftEntity || !positionData) return;

  const position = Cesium.Cartesian3.fromDegrees(
    Number(positionData.lon) || 58.38,
    Number(positionData.lat) || 37.95,
    modelHeight
  );

  // Heading değerini al ve düzeltme yap
  const headingDegrees = Number(positionData.hdg) || 135;
  const correctedHeading = Cesium.Math.toRadians(headingDegrees + -160); // Aynı düzeltmeyi burada da uyguluyoruz
  const orientation = Cesium.Transforms.headingPitchRollQuaternion(
    position,
    new Cesium.HeadingPitchRoll(correctedHeading, 0, 0)
  );

  aircraftEntity.position = new Cesium.ConstantPositionProperty(position);
  aircraftEntity.orientation = new Cesium.ConstantProperty(orientation);
};

// Viewer'ı başlatma
const initializeViewer = () => {
  if (!cesiumContainer.value) return;
  const mapURl = import.meta.env.VITE_MAP_URL;
  viewer = new Cesium.Viewer(cesiumContainer.value, {
    baseLayer: new Cesium.ImageryLayer(
      new Cesium.OpenStreetMapImageryProvider({
        url: mapURl,
      })
    ),
    timeline: false,
    animation: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    baseLayerPicker: false,
    navigationHelpButton: false,
    fullscreenButton: false,
    infoBox: false,
    selectionIndicator: false,
    shouldAnimate: true,
    creditContainer: undefined,
    creditViewport: undefined,
  });

  viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(0, 0, 20000000),
    orientation: {
      heading: Cesium.Math.toRadians(0.0),
      pitch: Cesium.Math.toRadians(-90.0),
      roll: 0.0,
    },
  });
};

onMounted(() => {
  initializeViewer();
  if (currentPosition.value) initializeAircraft(currentPosition.value);
});

// Store'daki currentPosition'ı izle
watch(
  () => currentPosition.value,
  (newData) => {
    if (newData) {
      if (!aircraftEntity) {
        initializeAircraft(newData);
      } else {
        updateAircraftPosition(newData);
      }
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  if (viewer) {
    viewer.destroy();
    viewer = null;
    aircraftEntity = null;
  }
});
</script>

<template>
  <div class="relative w-full h-full">
    <div ref="cesiumContainer" class="w-full h-full"></div>
  </div>
</template>

<style>
.cesium-viewer-bottom {
  display: none !important;
}
</style>
