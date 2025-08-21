import { getData } from "@/api/crudApi";
import { API_ENDPOINTS } from "@/api/endPoints";
import type {
  FlightPosition,
  PlacePhotosResponse,
} from "@/types/ResponseTypes";
import { useQuery } from "@tanstack/vue-query";

export const useGetFlightPathQuery = () => {
  return useQuery<FlightPosition>({
    queryKey: ["flight"],
    queryFn: async () => {
      const res = await getData<FlightPosition>(API_ENDPOINTS.FLIGHT);
      return res.data;
    },
  });
};

export const useGetFlyTimeQuery = () => {
  return useQuery<{
    fly_start: string;
    fly_end: string;
    arrival_airport: string;
    departure_airport: string;
    registration_number: string;
  }>({
    queryKey: ["flight-time"],
    queryFn: async () => {
      const res = await getData<{
        fly_start: string;
        fly_end: string;
        arrival_airport: string;
        departure_airport: string;
        registration_number: string;
      }>(API_ENDPOINTS.FLY_TIME);
      return res.data;
    },
  });
};

export const useGetPlacePhotosQuery = (data: {
  page: number;
  page_size?: number;
  place?: string;
  created_at?: string;
}) => {
  return useQuery({
    queryKey: ["flight-photos", data],
    queryFn: async () => {
      const res = await getData<PlacePhotosResponse>(
        API_ENDPOINTS.PLACE_PHOTOS,
        data
      );
      return res.data;
    },
  });
};
