import { onMounted, onUnmounted, ref, type Ref } from "vue";

interface UseInfiniteScrollOptions {
  element: Ref<HTMLElement | null>;
  callback: () => void;
  offset?: number;
  disabled?: Ref<boolean>;
}

export function useInfiniteScroll({
  element,
  callback,
  offset = 100,
  disabled = ref(false),
}: UseInfiniteScrollOptions) {
  const handleScroll = () => {
    const el = element.value;
    if (!el || disabled.value) return;

    const scrollBottom = el.scrollTop + el.clientHeight;
    const scrollHeight = el.scrollHeight;

    if (scrollBottom >= scrollHeight - offset) {
      callback();
    }
  };

  onMounted(() => {
    if (element.value) {
      element.value.addEventListener("scroll", handleScroll);
    }
  });

  onUnmounted(() => {
    if (element.value) {
      element.value.removeEventListener("scroll", handleScroll);
    }
  });
}
