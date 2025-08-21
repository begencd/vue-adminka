<script lang="ts" setup>
import { useRoute } from "vue-router";
import VideosCategories from "./VideosCategories.vue";
import FilmsCategories from "./FilmsCategories.vue";
import BooksCategories from "./BooksCategories.vue";

const route = useRoute();
</script>

<template>
  <div class="py-4">
    <VideosCategories v-if="route.path.includes('videos')" />
    <FilmsCategories v-if="route.path.includes('films')" />
    <BooksCategories v-if="route.path.includes('books')" />
  </div>
</template>
