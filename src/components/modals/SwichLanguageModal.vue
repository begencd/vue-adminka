<script lang="ts" setup>
import { useAppStore, useModalStore } from "@/stores";
import { CircleCheck } from "lucide-vue-next";
import { ref } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps<{
  modalId: string;
}>();

const { locale } = useI18n();
const { setLocale } = useAppStore();
const { closeModal } = useModalStore();
const languages = ref<string[]>(["ru", "en", "tk", "tr"]);

const changeLanguage = async (lang: string) => {
  const html = document.querySelector("html");
  if (props.modalId) {
    await setLocale(lang).then(() => {
      html?.setAttribute("lang", lang);
      closeModal(props.modalId);
      window.location.reload();
    });
  }
};
</script>

<template>
  <div class="p-4 flex flex-col gap-2">
    <div v-for="lang in languages" :key="lang" @click="changeLanguage(lang)">
      <div
        class="flex items-center justify-between bg-dark-secondary p-2 rounded-lg hover:bg-dark-secondary/80 transition-colors cursor-pointer"
      >
        <span>{{ $t(`languages.${lang}`) }}</span>
        <CircleCheck v-if="locale === lang" />
      </div>
    </div>
  </div>
</template>
