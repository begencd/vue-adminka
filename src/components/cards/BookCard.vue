<script lang="ts" setup>
import { useModalStore } from "@/stores";
import { useBooksStore } from "@/stores";
import { formatDate } from "@/utils/helper";
import { defineAsyncComponent } from "vue";

const PdfPreviewModal = defineAsyncComponent(
  () => import("@/components/modals/PdfPreviewModal.vue")
);

const props = defineProps<{
  title: string;
  imgUrl: string;
  pdfUrl: string;
  createdDate?: string;
}>();
const { openModal } = useModalStore();
const { setActiveBookUrl } = useBooksStore();

const handleClick = () => {
  setActiveBookUrl(props.pdfUrl);
  openModal(PdfPreviewModal, {
    modalId: `pdf-${Date.now()}`,
    isWrapper: false,
  });
};
</script>

<template>
  <div @click="handleClick" class="relative">
    <div class="w-full h-full">
      <img :src="imgUrl" class="w-full h-full rounded-lg object-cover" />
    </div>
    <h2 class="text-sm xs:text-base sm:text-sm text-balance mt-2">
      {{ title }}
    </h2>
    <span v-if="createdDate" class="text-[10px] text-white/90">{{
      formatDate(createdDate)
    }}</span>
  </div>
</template>
