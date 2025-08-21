<script lang="ts" setup>
import { defineAsyncComponent, computed, watch, type ComputedRef } from "vue";
import {
  useRoute,
  type RouteLocationNormalizedLoadedGeneric,
} from "vue-router";
import { useAppStore, useFlightStore, useMusicsStore } from "@/stores";
import { isEmptyObject } from "@/utils/helper";
import { storeToRefs } from "pinia";
import { useFlightPathStream } from "@/composables/useFlightPathStream";
import PageLoadingComponent from "@/components/app/PageLoadingComponent.vue";

const CategoriesSidebar = defineAsyncComponent(
  () => import("@/components/categories/CategoriesSidebar.vue")
);
const Container = defineAsyncComponent(
  () => import("@/components/app/Container.vue")
);
const Header = defineAsyncComponent(
  () => import("@/components/app/Header.vue")
);
const MiniMusicPlayer = defineAsyncComponent(
  () => import("@/components/players/MiniMusicPlayer.vue")
);
const GlobalModal = defineAsyncComponent(
  () => import("@/components/modals/GlobalModal.vue")
);
const SubHeader = defineAsyncComponent(
  () => import("@/components/app/SubHeader.vue")
);

const { activeMusic, isActiveMiniMusicPlayer } = storeToRefs(useMusicsStore());
const { isMobile } = storeToRefs(useAppStore());
const flightStore = useFlightStore();
const { flightData } = useFlightPathStream();

watch(
  flightData,
  (newVal) => {
    try {
      if (newVal) {
        flightStore.setCurrentPosition(newVal);
      }
    } catch (error) {
      console.error("Flight data error:", error);
    }
  },
  { immediate: true }
);

const route: RouteLocationNormalizedLoadedGeneric = useRoute();
const splitterRoute: ComputedRef<string[]> = computed(() =>
  route.path.split("/")
);

console.log(splitterRoute.value);

const showSubHeader: ComputedRef<boolean> = computed(
  () => route.path !== "/" && splitterRoute.value.length <= 2
);

const musicsRoute: ComputedRef<boolean> = computed(
  () => route.path === "/musics"
);

const showCategoriesSidebar: ComputedRef<boolean> = computed(
  () =>
    route.fullPath !== "/" &&
    !route.fullPath.includes("musics") &&
    !route.fullPath.includes("games") &&
    !route.fullPath.includes("kids") &&
    !route.fullPath.includes("flight-info") &&
    !isMobile.value
);

const showHeader: ComputedRef<boolean> = computed(() => route.path === "/");

const showMiniMusicPlayer: ComputedRef<boolean> = computed(() =>
  route.path.includes("musics")
);
</script>

<template>
  <div
    class="w-full h-full relative"
    :style="[musicsRoute ? '' : 'overflow:hidden']"
  >
    <Header v-if="showHeader" />

    <SubHeader v-if="showSubHeader" />

    <div
      :style="[
        !showCategoriesSidebar ? 'height:calc(100% - 66px)' : '',
        splitterRoute.length > 2
          ? 'height:calc(100%) !important'
          : 'height: calc(100% - 56px)',
        musicsRoute ? 'height:calc(100%) !important' : '',
        !showSubHeader && !$route.fullPath.includes('/')
          ? 'height:calc(100%) !important'
          : '',
      ]"
      class="flex w-full relative justify-end"
    >
      <CategoriesSidebar v-if="showCategoriesSidebar" />

      <main
        :style="[
          showSubHeader && !route.fullPath.includes('flight-info')
            ? 'margin-top:2rem; padding-bottom:2rem;'
            : !route.fullPath.includes('flight-info') && 'margin-top:0.5rem;',
          !showCategoriesSidebar && 'width:100%;',
        ]"
        class="main"
      >
        <Container :class="{ '!px-0': route.fullPath.includes('flight-info') }">
          <RouterView />
        </Container>
      </main>
    </div>

    <GlobalModal />

    <teleport to="body">
      <MiniMusicPlayer
        v-if="
          !isEmptyObject(activeMusic) &&
          isActiveMiniMusicPlayer &&
          showMiniMusicPlayer
        "
      />
    </teleport>
    <PageLoadingComponent />
  </div>
</template>

<style scoped lang="scss">
.main {
  width: calc(100% - 300px);

  @media (max-width: 1024px) {
    width: calc(100% - 200px);
  }
}
</style>
