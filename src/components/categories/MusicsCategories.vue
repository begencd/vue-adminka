<script setup lang="ts">
import { useGetMusicCategoriesQuery } from "@/queries/useMusicsQueries";
import CategoryCard from "@/components/cards/CategoryCard.vue";
import { useModalStore, useMusicsStore } from "@/stores";
import { storeToRefs } from "pinia";

const { closeModal } = useModalStore();
defineProps<{
  modalId: string;
}>();
const { musicsPaginationData } = storeToRefs(useMusicsStore());

const { data: musicsCategoriesData } = useGetMusicCategoriesQuery({
  enabled: true,
  value: musicsPaginationData.value,
});
</script>

<template>
  <CategoryCard
    :key="'musics-category-all'"
    :href="`musics/all`"
    :image="'all'"
    class="basis-[calc(50%-8px)]"
    :title="$t('all')"
    @custom-click="() => {
    $router.push({ name: 'MusicsCategory', params: { categoryid: 'all' }, });
    closeModal(modalId!); } "
  />
  <CategoryCard
    v-for="category in musicsCategoriesData"
    :key="category.id"
    :image="category.image"
    :href="`musics/${category.id}`"
    class="basis-[calc(50%-8px)]"
    :title="category.name"
    @custom-click="
      () => {
        $router.push({
          name: 'MusicsCategory',
          params: { categoryid: category.id },
        });
        closeModal(modalId);
      }
    "
  />
</template>
