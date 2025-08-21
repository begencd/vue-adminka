<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import Button from "@/components/app/Button.vue";
import { ZoomIn, ZoomOut, UndoDot, RedoDot, XIcon } from "lucide-vue-next";
import { useBooksStore, useModalStore } from "@/stores";
import { storeToRefs } from "pinia";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "@/workers/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const props = defineProps<{
  modalId: string;
}>();

const booksStore = useBooksStore();
const { activeBookUrl } = storeToRefs(booksStore);

const pdfCanvas = ref<HTMLCanvasElement | null>(null);
const pageNum = ref<number>(1);
const totalPages = ref<number>(0);
const scale = ref<number>(1.0);
const isFullScreen = ref<boolean>(true);
const isLoading = ref<boolean>(true);
let pdfDoc: pdfjsLib.PDFDocumentProxy | null = null;

const loadPdf = async () => {
  if (!activeBookUrl.value) return;

  isLoading.value = true;

  try {
    const loadingTask = pdfjsLib.getDocument(activeBookUrl.value);
    pdfDoc = await loadingTask.promise;
    totalPages.value = pdfDoc.numPages;
    await renderPage(pageNum.value);
  } catch (error) {
    console.error("PDF yüklenirken hata:", error);
  } finally {
    isLoading.value = false;
  }
};

const renderPage = async (num: number) => {
  if (!pdfCanvas.value || !pdfDoc) return;

  const canvas = pdfCanvas.value;
  const context = canvas.getContext("2d");
  if (!context) return;

  try {
    isLoading.value = true;

    const page = await pdfDoc.getPage(num);
    const viewport = page.getViewport({ scale: scale.value });

    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;

    context.clearRect(0, 0, canvas.width, canvas.height);

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };
    await page.render(renderContext).promise;
  } catch (error) {
    console.error("Sayfa render edilirken hata:", error);
  } finally {
    isLoading.value = false;
  }
};

const nextPage = () => {
  if (pageNum.value < totalPages.value) {
    pageNum.value++;
    renderPage(pageNum.value);
  }
};

const prevPage = () => {
  if (pageNum.value > 1) {
    pageNum.value--;
    renderPage(pageNum.value);
  }
};

const zoomIn = () => {
  scale.value = Math.min(scale.value + 0.1, 3);
  renderPage(pageNum.value);
};

const zoomOut = () => {
  scale.value = Math.max(scale.value - 0.1, 0.5);
  renderPage(pageNum.value);
};

onMounted(loadPdf);

onUnmounted(() => {
  if (pdfDoc) {
    pdfDoc.destroy();
    pdfDoc = null;
  }
});

const { closeModal } = useModalStore();
</script>

<template>
  <div
    :class="[
      isFullScreen
        ? 'h-full max-w-full my-0 mt-0 mx-0'
        : 'max-h-[calc(100vh-50px)] max-w-[90%] my-2 mt-4 mx-auto',
    ]"
    class="p-4 bg-[#121212] rounded-lg shadow-lg text-white"
  >
    <div
      class="flex items-center justify-between bg-[#1a1a1a] p-2 rounded-md mb-4"
    >
      <div class="flex items-center gap-2">
        <Button
          :icon="XIcon"
          class="!bg-dark-modal-bg hover:!bg-dark-modal-bg/80"
          @click="closeModal(props.modalId)"
        />
        <Button
          :icon-size="'sm'"
          :icon="UndoDot"
          :disabled="pageNum <= 1"
          @click="prevPage"
        />
        <span class="text-xs font-medium text-gray-300">
          {{ $t("bookPage.page") }}: {{ pageNum }} / {{ totalPages }}
        </span>
        <Button
          :iconSize="'sm'"
          :icon="RedoDot"
          :disabled="pageNum >= totalPages"
          @click="nextPage"
        />
      </div>

      <div class="flex items-center gap-2">
        <Button
          :iconSize="'sm'"
          :icon="ZoomOut"
          @click="zoomOut"
          :disabled="scale <= 0.5"
        />
        <span class="text-xs text-gray-300"
          >{{ (scale * 100).toFixed(0) }}%</span
        >
        <Button :iconSize="'sm'" :icon="ZoomIn" @click="zoomIn" />
      </div>
    </div>

    <div
      class="relative overflow-auto bg-[#2a2a2a] rounded-md border border-[#4b4b4a] h-full"
      :class="[
        isFullScreen
          ? 'max-h-[calc(100vh-100px)]'
          : 'max-h-[calc(100vh-170px)]',
      ]"
    >
      <!-- Loading Overlay -->
      <div
        v-if="isLoading"
        class="absolute inset-0 bg-black/60 flex items-center justify-center z-10"
      >
        <svg
          class="animate-spin h-5 w-5 text-white"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          ></circle>
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8z"
          ></path>
        </svg>
        <span class="ml-2 text-sm">{{ $t("loading") }}...</span>
      </div>

      <!-- PDF Canvas -->
      <canvas ref="pdfCanvas" class="mx-auto h-full max-h-full"></canvas>

      <!-- Not Found Message -->
      <div
        v-if="!activeBookUrl && !isLoading"
        class="text-center text-gray-400 p-4"
      >
        PDF not found
      </div>
    </div>
  </div>
</template>

<style scoped>
canvas {
  max-width: 100%;
}
button:disabled {
  background-color: #4b4b4a;
  cursor: not-allowed;
}
</style>
