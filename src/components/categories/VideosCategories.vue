<script setup lang="ts">
import CategoryCard from "@/components/cards/CategoryCard.vue";
import { useAppStore, useModalStore, useVideosStore } from "@/stores";
import { useGetVideoCategoriesQuery } from "@/queries/useVideosQueries";
import { storeToRefs } from "pinia";
const { data: videoCategoriesData } = useGetVideoCategoriesQuery(true);
const { closeModal } = useModalStore();
const { isMobile } = storeToRefs(useAppStore());
const { setActiveCategory, setVideosPaginationData, setActiveCategoryName } =
  useVideosStore();
const { activeCategory, videosPaginationData } = storeToRefs(useVideosStore());
defineProps<{
  modalId?: string;
}>();

const changeCategory = (categoryId: string, categoryName: string) => {
  if (categoryId === "all") {
    setActiveCategory("");
    setVideosPaginationData({
      ...videosPaginationData.value,
      categories: "",
    });
    setActiveCategoryName(categoryName);
  } else {
    setActiveCategory(categoryId);
    setVideosPaginationData({
      ...videosPaginationData.value,
      categories: categoryId,
    });
    setActiveCategoryName(categoryName);
  }
};
</script>

<template>
  <template v-if="isMobile">
    <CategoryCard
      :key="'videos-category-all'"
      :href="`videos/all`"
      :image="'all'"
      class="basis-[calc(50%-8px)]"
      :title="$t('all')"
      @custom-click="
        () => {
          $router.push({
            name: 'VideosCategory',
            params: { categoryid: 'all' },
          });
          closeModal(modalId!);
        }
      "
    />
    <CategoryCard
      v-for="category in videoCategoriesData"
      :key="category.id"
      :image="category.image"
      :href="`videos/${category.id}`"
      class="basis-[calc(50%-8px)]"
      :title="category.name"
      @custom-click="
        () => {
          $router.push({
            name: 'VideosCategory',
            params: { categoryid: category.id },
          });
          closeModal(modalId!);
        }
      "
    />
  </template>
  <template v-else>
    <ul class="flex flex-col gap-1">
      <li
        @click="changeCategory('all', 'All')"
        class="px-6 py-2 hover:bg-green transition-colors rounded-md cursor-pointer flex items-center gap-2"
        :class="[activeCategory?.length === 0 ? 'bg-green' : '']"
      >
        <!-- <GalleryVertical :size="24" /> -->
        <span>{{ $t("all") }}</span>
      </li>
      <li
        v-for="category in videoCategoriesData"
        :key="category.id"
        @click="changeCategory(String(category.id), category.name)"
        class="px-6 py-2 hover:bg-green transition-colors rounded-md cursor-pointer flex items-center gap-2"
        :class="[activeCategory === String(category.id) ? 'bg-green' : '']"
      >
        <!-- <div class="size-[24px]">
          <img class="size-full" :src="category.image" alt="" />
        </div> -->
        <span>{{ category.name }}</span>
      </li>
    </ul>
  </template>
</template>
