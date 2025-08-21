// src/stores/flight.ts
import { defineStore } from "pinia";
import { ref } from "vue";
import type { PlacePhoto, FlightPosition } from "@/types/ResponseTypes";

export const useFlightStore = defineStore("flight", () => {
  const currentPosition = ref<FlightPosition | null>(null);
  const placePhotos = ref<PlacePhoto[]>([]);
  const placePhotosPaginationData = ref<{
    page: number;
    page_size?: number;
    place?: string;
    created_at?: string;
  }>({ page: 1, page_size: 10, place: "ASB" });
  const isActivePlaneCard = ref<boolean>(true);

  const setCurrentPosition = (position: FlightPosition) => {
    currentPosition.value = { ...position };
  };

  const clearPosition = () => {
    currentPosition.value = null;
  };

  const setPlacePhotos = (photos: PlacePhoto[]) => {
    placePhotos.value = [...placePhotos.value, ...photos];
  };

  const setIsActivePlaneCard = (value: boolean) => {
    isActivePlaneCard.value = value;
    console.log("====================================");
    console.log("isActivePlaneCard", isActivePlaneCard.value);
    console.log("====================================");
  };

  const setPlacePhotosPaginationData = (
    page: number,
    page_size?: number,
    place?: string,
    created_at?: string
  ) => {
    placePhotosPaginationData.value = { page, page_size, place, created_at };
  };

  return {
    currentPosition,
    placePhotos,
    placePhotosPaginationData,
    isActivePlaneCard,
    setPlacePhotosPaginationData,
    setPlacePhotos,
    setCurrentPosition,
    clearPosition,
    setIsActivePlaneCard,
  };
});
