<script setup lang="ts">
import Card from "@/components/cards/Card.vue";
import { BookText, Film, Gamepad2, Music2, SquarePlay } from "lucide-vue-next";
import { ref, watch, type Component } from "vue";
import { useFlightStore } from "@/stores/flight";
import { storeToRefs } from "pinia";
import { useI18n } from "vue-i18n";

interface CategoryOther {
  time: Date;
  name: string;
  speed: number;
  height: number;
}

interface CategoryItem {
  title: string;
  desc: string;
  imgUrl: string;
  route: string;
  icon?: Component;
  other?: CategoryOther;
}
const { t, locale } = useI18n();
const flightStore = useFlightStore();
const { currentPosition, isActivePlaneCard } = storeToRefs(flightStore);

const categories = ref<CategoryItem[]>([]);

function updateCategories() {
  const allCategories: CategoryItem[] = [
    {
      title: t("homePage.cardTitles.filmTitle"),
      desc: t("homePage.cardDescs.filmDesc"),
      imgUrl: "/src/assets/image/categories/film.jpg",
      route: "/films",
      icon: Film,
    },
    {
      title: t("homePage.cardTitles.videoTitle"),
      desc: t("homePage.cardDescs.videoDesc"),
      imgUrl: "/src/assets/image/categories/video.jpg",
      route: "/videos",
      icon: SquarePlay,
    },
    {
      title: t("homePage.cardTitles.audisTitle"),
      desc: t("homePage.cardDescs.audioDesc"),
      imgUrl: "/src/assets/image/categories/audio.jpg",
      route: "/musics",
      icon: Music2,
    },
    {
      title: t("homePage.cardTitles.bookTitle"),
      desc: t("homePage.cardDescs.bookDesc"),
      imgUrl: "/src/assets/image/categories/book.jpg",
      route: "/books",
      icon: BookText,
    },
    {
      title: t("homePage.cardTitles.gameTitle"),
      desc: t("homePage.cardDescs.gameDesc"),
      imgUrl: "/src/assets/image/categories/game.jpg",
      route: "/games",
      icon: Gamepad2,
    },
    {
      title: t("homePage.cardTitles.kidsTitle"),
      desc: t("homePage.cardDescs.kidsDesc"),
      imgUrl: "/src/assets/image/categories/kid.jpg",
      route: "/kids",
      icon: Music2,
    },
    {
      title: t("homePage.cardTitles.flightInfoTitle"),
      desc: t("homePage.cardDescs.flightInfoDesc"),
      imgUrl: "/src/assets/image/categories/flight.jpg",
      route: "/flight-info",
      other: {
        time: new Date(),
        name: "Plane No 1",
        speed: 380,
        height: 2000,
      },
    },
  ];

  categories.value = allCategories.filter(
    (category) =>
      category.route !== "/flight-info" || isActivePlaneCard.value === false
  );
}

updateCategories();

watch([locale, isActivePlaneCard], () => {
  updateCategories();
});

watch(
  () => currentPosition.value,
  (newPosition) => {
    if (newPosition) {
      const flightCategory = categories.value.find(
        (category) => category.route === "/flight-info"
      );
      if (flightCategory && isActivePlaneCard.value) {
        flightCategory.other = {
          time: new Date(newPosition.ti),
          name: newPosition.flight || "Plane No 1",
          speed: Number(newPosition.spd) || 380,
          height: Number(newPosition.alt) || 2000,
        };
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <div class="w-full h-full p-0 md:py-4">
    <div class="grid-container">
      <Card
        v-for="(category, index) in categories"
        :key="index"
        :img-url="category.imgUrl"
        type="main"
        :class="[
          { 'active-plane-card': !isActivePlaneCard },
          !isActivePlaneCard ? 'active-plane' : 'deactive-plane',
          `card category-${index}`,
        ]"
        :content="category.desc"
        :title="category.title"
        :href="category.route"
        :icon="category.icon"
        :other="category.other"
      />
    </div>
  </div>
</template>

<style scoped>
.grid-container {
  display: grid;
  width: 100%;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(6, minmax(0, 1fr));
  gap: 1rem;
  height: 100%;
}

.grid-container .card {
}

.grid-container .category-0 {
  grid-column: span 1;
  grid-row: span 3;
}

.grid-container .category-1 {
  grid-column: span 1;
  grid-row: span 3;
}

.grid-container .category-2 {
  grid-column: span 1;
  grid-row: span 2;
}

.grid-container .deactive-plane.category-2 {
  grid-column: span 1;
  grid-row: span 3;
}

.grid-container .category-3 {
  grid-column: span 1;
  grid-row: span 2;
}
.grid-container .deactive-plane.category-3 {
  grid-column: span 1;
  grid-row: span 3;
}

.grid-container .category-4 {
  grid-column: span 1;
  grid-row: span 3;
}

.grid-container .category-5 {
  grid-column: span 1;
  grid-row: span 3;
}

.grid-container .category-6 {
  grid-column: span 1;
  grid-row: span 2;
}

.grid-container .category-7 {
  grid-column: span 1;
  grid-row: span 2;
}

@media (max-width: 768px) {
  .grid-container {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(12, minmax(0, 1fr));

    .deactive-plane {
      grid-row: span 3 !important;
    }

    .deactive-plane {
      grid-row: span 4 !important;
    }

    .category-6 {
      grid-column: span 2;
      grid-row: span 3;
    }
    .category-3 {
      grid-row: span 3;
    }
    .category-2 {
      grid-row: span 3;
    }
  }
}
</style>
