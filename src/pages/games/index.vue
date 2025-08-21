<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useGamesStore } from "@/stores/games";
import type { IGame } from "@/types/StoreTypes";
import GridWrapper from "@/components/app/GridWrapper.vue";

const { games } = storeToRefs(useGamesStore());

const openGame = (game: IGame) => {
  if (game) {
    window.open(game.url, "_blank");
  }
};
</script>

<template>
  <div class="py-4 2xl:max-w-[2500px] mx-auto">
    <GridWrapper class="2xl:!grid-cols-6">
      <div
        @click="openGame(game)"
        class="relative aspect-square"
        v-for="game in games"
        :key="game.name"
      >
        <div class="w-full h-full">
          <img
            :src="game.image"
            class="w-full h-full rounded-lg object-cover"
          />
        </div>
        <h2 class="text-sm text-balance mt-2 text-center">{{ game.name }}</h2>
      </div>
    </GridWrapper>
  </div>
</template>

<style scoped>
button:disabled {
  background-color: #4b4b4a;
  cursor: not-allowed;
}
</style>
