<script lang="ts" setup>
import { Languages } from "lucide-vue-next";
import Button from "@/components/app/Button.vue";
import Container from "./Container.vue";
import SwichLanguageModal from "@/components/modals/SwichLanguageModal.vue";
import { useAppStore, useFlightStore, useModalStore } from "@/stores";
import { computed, ref, onMounted, onUnmounted, watch } from "vue";
import { useGetFlyTimeQuery } from "@/queries/useFlightQueries";
import { storeToRefs } from "pinia";

const { openModal } = useModalStore();
const { locale } = storeToRefs(useAppStore());

const { currentPosition } = storeToRefs(useFlightStore());
const { setIsActivePlaneCard } = useFlightStore();

const { data: flyTimeData } = useGetFlyTimeQuery();

const goAdmin = () => {
  window.open("http://airlines.tm:7777/admin/login/?next=/admin/", "_blank");
};

const flightDurationMinutes = computed(() => {
  if (flyTimeData.value?.fly_start && flyTimeData.value?.fly_end) {
    const start = new Date(flyTimeData.value.fly_start);
    const end = new Date(flyTimeData.value.fly_end);
    const durationMs = end.getTime() - start.getTime();
    return Math.floor(durationMs / (1000 * 60));
  }
  return 1;
});

const departureTime = computed(() => {
  if (flyTimeData.value?.fly_start) {
    return new Date(flyTimeData.value.fly_start);
  }
  return new Date();
});

const arrivalTime = computed(() => {
  if (flyTimeData.value?.fly_end) {
    return new Date(flyTimeData.value.fly_end);
  }
  const arrival = new Date(departureTime.value);
  arrival.setMinutes(arrival.getMinutes() + flightDurationMinutes.value);
  return arrival;
});

const isFlightCompleted = computed(() => {
  if (!flyTimeData.value?.fly_end) return false;
  const currentTime = new Date().getTime();
  const endTime = arrivalTime.value.getTime();
  const completed = currentTime >= endTime;
  return completed;
});

const formatTime = (date: Date): string => {
  return date.toLocaleTimeString("tm-TK", {
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
};

const planePosition = ref(0);

const loadPlanePosition = () => {
  const savedPosition = localStorage.getItem("planePosition");
  if (savedPosition) {
    planePosition.value = Number(savedPosition);
  }
};

const savePlanePosition = () => {
  localStorage.setItem("planePosition", planePosition.value.toString());
};

const passedPathWidth = computed(() => {
  return (planePosition.value / 100) * 105;
});

const remainingPathWidth = computed(() => {
  return 105 - passedPathWidth.value;
});

const planeOffset = computed(() => {
  return (planePosition.value / 100) * 105;
});

let animationFrameId: number | null = null;

const animatePlane = () => {
  if (!flyTimeData.value?.fly_start || !flyTimeData.value?.fly_end) {
    return;
  }

  const startTime = departureTime.value.getTime();
  const endTime = arrivalTime.value.getTime();
  const totalDurationMs = endTime - startTime;
  const updatePosition = () => {
    const currentTime = new Date().getTime();

    if (currentTime >= endTime) {
      planePosition.value = 100;
      savePlanePosition();
      return;
    }

    if (currentTime < startTime) {
      planePosition.value = 0;
      savePlanePosition();
      animationFrameId = requestAnimationFrame(updatePosition);
      return;
    }

    const elapsedTime = currentTime - startTime;
    const progress = (elapsedTime / totalDurationMs) * 100;
    planePosition.value = Math.min(Math.max(progress, 0), 100);
    savePlanePosition();

    animationFrameId = requestAnimationFrame(updatePosition);
  };

  updatePosition();
};

onMounted(() => {
  loadPlanePosition();
  if (flyTimeData.value && !isFlightCompleted.value) {
    animatePlane();
  }
});

watch(
  flyTimeData,
  (newData) => {
    if (newData) {
      if (newData.arrival_airport && newData.arrival_airport === "--") {
        setIsActivePlaneCard(true);
      } else if (newData.arrival_airport && newData.arrival_airport !== "--") {
        setIsActivePlaneCard(false);
      }
    }
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    if (newData && !isFlightCompleted.value) {
      console.log("flyTimeData changed, restarting animation");
      animatePlane();
    }
  },
  { deep: true }
);

watch(planePosition, () => {
  savePlanePosition();
});

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
});

let lastTap = 0;
const doubleTapHandler = () => {
  const currentTime = new Date().getTime();
  const tapLength = currentTime - lastTap;
  if (tapLength < 300 && tapLength > 0) {
    goAdmin();
  }
  lastTap = currentTime;
};
</script>

<template>
  <header class="sticky top-0 py-2 z-10 bg-green">
    <Container>
      <div class="flex justify-between items-center">
        <div
          class="flex md:hidden items-center gap-6"
          @click="doubleTapHandler"
        >
          <img src="../../assets/minilogo.svg" alt="logo" />
        </div>

        <div
          class="flex items-center gap-4"
          v-show="currentPosition && !isFlightCompleted"
        >
          <span class="font-semibold">{{ formatTime(departureTime) }}</span>
          <div class="relative">
            <svg
              width="106"
              height="24"
              viewBox="0 0 106 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="1"
                y="11"
                :width="passedPathWidth"
                height="2"
                rx="1"
                fill="white"
              />
              <rect
                :x="1 + passedPathWidth"
                y="11"
                :width="remainingPathWidth"
                height="2"
                rx="1"
                fill="#292929"
              />
              <rect y="10" width="4" height="4" rx="2" fill="white" />
              <rect
                x="102.5"
                y="10.5"
                width="3"
                height="3"
                rx="1.5"
                stroke="white"
              />
            </svg>
            <svg
              class="plane"
              :style="{ left: `${planeOffset - 1}px` }"
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1.66667 5.83333L3.33333 5.83333L4.66667 8.33333L6.66667 8.33333L4.66667 1.66667L6.66667 1.66667L9.66667 8.33333L12.6667 8.33333C13.0667 8.33333 13.3958 8.49688 13.6533 8.82398C13.9108 9.15108 14.0396 9.54167 14.0396 9.99583C14.0396 10.45 13.9108 10.8406 13.6533 11.1677C13.3958 11.4948 13.0667 11.6583 12.6667 11.6583L9.66667 11.6583L6.66667 18.325L4.66667 18.325L6.66667 11.6583L4.66667 11.6583L3.33333 14.1583L1.66667 14.1583L2.66667 9.99583L1.66667 5.83333Z"
                fill="white"
              />
            </svg>
          </div>
          <span class="font-semibold">{{ formatTime(arrivalTime) }}</span>
        </div>

        <div
          @dblclick="goAdmin"
          @click="$router.push('/')"
          class="hidden md:inline-block cursor-pointer"
        >
          <img src="../../assets/logo.svg" alt="" class="w-[200px] h-[50px]" />
        </div>

        <div class="flex gap-2 justify-end items-center w-auto md:w-[200px]">
          <span class="font-bold xs:text-sm">
            {{ $t(`languages.${locale}`) }}</span
          >
          <Button
            :icon="Languages"
            @click="
              openModal(SwichLanguageModal, {
                modalId: `lang-${Date.now()}`,
                isWrapper: true,
              })
            "
          />
        </div>
      </div>
    </Container>
  </header>
</template>

<style scoped>
.relative {
  position: relative;
  width: 106px;
  height: 24px;
}

.plane {
  position: absolute;
  top: 2px;
  transition: left 0.5s linear;
}
</style>
