import type { IModalTypes } from "@/types/StoreTypes";
import { defineStore } from "pinia";
import { ref, type Component } from "vue";

export const useModalStore = defineStore("modal", () => {
  const modals = ref<IModalTypes[]>([]);
  const isVisible = ref<boolean>(false);

  function openModal(component: Component, props?: Record<string, any>) {
    const id = `modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    modals.value.push({
      id: props?.modalId ? props.modalId : id,
      component,
      props,
    });
  }

  function closeModal(id: string) {
    const index = modals.value.findIndex((modal) => modal.id === id);
    if (index !== -1) {
      modals.value.splice(index, 1);
    }
  }

  function closeAllModals() {
    modals.value = [];
  }

  function toggleModalVisibility() {
    isVisible.value = !isVisible.value;
    console.log("toggleModalVisibility", isVisible.value);
  }

  function animationCloseModal(id: string) {
    isVisible.value = false;
    const index = modals.value.findIndex((modal) => modal.id === id);
    setTimeout(() => {
      if (index !== -1) {
        modals.value.splice(index, 1);
      }
    }, 400);
  }

  return {
    modals,
    isVisible,
    openModal,
    closeModal,
    animationCloseModal,
    closeAllModals,
    toggleModalVisibility,
  };
});
