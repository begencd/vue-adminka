<script lang="ts" setup>
import {
  Film,
  LayoutGrid,
  Home,
  Music2,
  BookText,
  Gamepad2,
  SquarePlay,
  Blocks,
  Plane,
} from "lucide-vue-next";
import Button from "@/components/app/Button.vue";
import Container from "./Container.vue";
import { useAppStore, useModalStore } from "@/stores";
import CategoriesModal from "@/components/categories/CategoriesModal.vue";
import {
  useRoute,
  type RouteLocationNormalizedLoadedGeneric,
} from "vue-router";
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useI18n } from "vue-i18n";

const { openModal } = useModalStore();
const { isMobile } = storeToRefs(useAppStore());
const route: RouteLocationNormalizedLoadedGeneric = useRoute();
const { t } = useI18n();

const openCategoryModal = () => {
  const path = route.path;
  const isWrapper = false;

  if (path.includes("musics")) {
    openModal(CategoriesModal, { modalId: `musics-${Date.now()}`, isWrapper });
  } else if (path.includes("films")) {
    openModal(CategoriesModal, { modalId: `films-${Date.now()}`, isWrapper });
  } else if (path.includes("books")) {
    openModal(CategoriesModal, { modalId: `books-${Date.now()}`, isWrapper });
  } else if (path.includes("games")) {
    openModal(CategoriesModal, { modalId: `games-${Date.now()}`, isWrapper });
  } else if (path.includes("videos")) {
    openModal(CategoriesModal, { modalId: `videos-${Date.now()}`, isWrapper });
  } else if (path.includes("kids")) {
    openModal(CategoriesModal, { modalId: `kids-${Date.now()}`, isWrapper });
  }
};
const pageHeader = computed(() => {
  if (route.path.includes("musics")) {
    return { name: t("headerNames.audios"), icon: Music2 };
  } else if (route.path.includes("films")) {
    return { name: t("headerNames.films"), icon: Film };
  } else if (route.path.includes("books")) {
    return { name: t("headerNames.books"), icon: BookText };
  } else if (route.path.includes("games")) {
    return { name: t("headerNames.games"), icon: Gamepad2 };
  } else if (route.path.includes("videos")) {
    return { name: t("headerNames.videos"), icon: SquarePlay };
  } else if (route.path.includes("kids")) {
    return { name: t("headerNames.kids"), icon: Blocks };
  } else if (route.path.includes("flight-info")) {
    return { name: t("headerNames.flightInfo"), icon: Plane };
  }
});
</script>

<template>
  <header class="sticky top-0 py-2 z-10 bg-green">
    <Container>
      <div class="flex justify-between items-center">
        <div>
          <Button
            :transparent="!isMobile && true"
            :icon="Home"
            @click="$router.push({ path: '/' })"
            class="cursor-pointer"
          />
        </div>
        <div class="flex gap-2 items-center">
          <component :is="pageHeader?.icon" class="h-5 w-5" />
          <span class="text-lg">{{ pageHeader?.name }}</span>
        </div>
        <div
          class="flex gap-2 items-center"
          v-if="!route.path.includes('games') && !route.path.includes('kids')"
        >
          <Button
            :icon="LayoutGrid"
            :transparent="!isMobile && true"
            @click="openCategoryModal"
            class="flex md:hidden"
          />
          <!-- <Button
            :transparent="!isMobile && true"
            :icon="Search"
            class="cursor-pointer"
            @click="openSearchModal"
          /> -->
        </div>
      </div>
    </Container>
  </header>
</template>
