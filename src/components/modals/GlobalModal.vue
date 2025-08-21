<script setup lang="ts">
import { useModalStore } from "@/stores/index";
import { XIcon } from "lucide-vue-next";
import Button from "@/components/app/Button.vue";
import { onMounted, onUnmounted, ref, watch } from "vue";

const { modals, closeModal } = useModalStore();
const isVisible = ref(false);

watch(
  () => modals.length,
  (newLength) => {
    isVisible.value = newLength > 0;
    if (newLength > 0) {
      // Modal açıldığında tarihçeye bir durum ekle
      window.history.pushState({ modalOpen: true }, "", window.location.href);
    }
  },
  { immediate: true }
);

const handleCloseModal = (id: string) => {
  isVisible.value = false;
  setTimeout(() => closeModal(id), 300);
};

const handleEscKey = (event: KeyboardEvent) => {
  if (event.key === "Escape" && modals.length > 0) {
    const lastModal = modals[modals.length - 1];
    handleCloseModal(lastModal.id);
  }
};

const handleBackButton = (event: PopStateEvent) => {
  if (modals.length > 0) {
    event.preventDefault();
    const lastModal = modals[modals.length - 1];
    handleCloseModal(lastModal.id);
  }
};

onMounted(() => {
  window.addEventListener("keydown", handleEscKey);
  window.addEventListener("popstate", handleBackButton);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleEscKey);
  window.removeEventListener("popstate", handleBackButton);
});
</script>

<template>
  <teleport to="body">
    <transition-group name="modal" tag="div">
      <div
        v-for="modal in modals"
        :key="modal.id"
        class="fixed inset-0 z-50 modal-overlay"
        :class="[
          modal.props?.isWrapper ? 'flex items-center justify-center' : '',
        ]"
        v-show="isVisible"
      >
        <transition name="backdrop" appear>
          <div
            class="absolute inset-0 bg-black/50 backdrop-blur-sm"
            @click="modal.props?.isWrapper ? handleCloseModal(modal.id) : null"
          ></div>
        </transition>

        <transition name="modal-content" appear>
          <div
            :class="[
              modal.props?.isWrapper !== false
                ? 'relative bg-dark-modal-bg rounded-lg shadow-lg p-4 w-full max-w-md mx-4 sm:max-w-lg'
                : 'relative h-full',
            ]"
          >
            <div
              v-if="modal.props?.isWrapper !== false"
              class="absolute right-0 -top-12"
            >
              <Button
                :icon="XIcon"
                class="!bg-dark-modal-bg hover:!bg-dark-modal-bg/80"
                @click="handleCloseModal(modal.id)"
              />
            </div>
            <component :is="modal.component" v-bind="modal.props" />
          </div>
        </transition>
      </div>
    </transition-group>
  </teleport>
</template>

<style scoped>
.backdrop-enter-active,
.backdrop-leave-active {
  transition: opacity 0.3s ease;
}

.backdrop-enter-from,
.backdrop-leave-to {
  opacity: 0;
}

.backdrop-enter-to,
.backdrop-leave-from {
  opacity: 1;
}

.modal-content-enter-active,
.modal-content-leave-active {
  transition: all 0.3s ease;
}

.modal-content-enter-from,
.modal-content-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

.modal-content-enter-to,
.modal-content-leave-from {
  opacity: 1;
  transform: scale(1);
}
</style>
