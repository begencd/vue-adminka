// composables/useFlightPathStream.ts
import { ref, onMounted, onUnmounted } from "vue";
import { useFlightStore } from "@/stores/flight";
import type { FlightPosition } from "@/types/ResponseTypes";
import { API_ENDPOINTS } from "@/api/endPoints";

const flightData = ref<FlightPosition | null>(null);
const isConnected = ref(false);
let eventSource: EventSource | null = null;
let connectionCount = 0;

export const useFlightPathStream = () => {
  const flightStore = useFlightStore();
  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  const connectStream = () => {
    if (eventSource?.readyState === EventSource.OPEN) {
      connectionCount++;
      return;
    }

    eventSource = new EventSource(baseUrl + API_ENDPOINTS.FLIGHT);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      flightData.value = data;
      flightStore.setCurrentPosition(data); // Store'u güncelle
      isConnected.value = true;
    };

    eventSource.onerror = () => {
      console.error("Stream bağlantısında hata oluştu.");
      isConnected.value = false;
      eventSource?.close();
      eventSource = null;
    };

    connectionCount++;
  };

  const disconnectStream = () => {
    connectionCount--;
    if (connectionCount <= 0 && eventSource) {
      eventSource.close();
      eventSource = null;
      isConnected.value = false;
      connectionCount = 0;
    }
  };

  onMounted(connectStream);
  onUnmounted(disconnectStream);

  return { flightData, isConnected };
};
