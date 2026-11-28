import { useSuspenseQuery } from "@tanstack/react-query";
import type { Coords } from "../types";
import { getWeather } from "../API_old";
import type { WeatherSchema } from "../schemas/weatherSchema";

export function useWeather(coords: Coords) {
  const { lat, lon } = coords;
  return useSuspenseQuery({
    queryKey: ["weather", lat, lon],
    queryFn: () =>
      getWeather({
        lat,
        lon,
      }) as Promise<WeatherSchema>,
  });
}

// export function useWeather(coords: Coords) {
//   const { data, error, isLoading } = useSuspenseQuery({
//     queryKey: ["weather", coords.lat, coords.lon],
//     queryFn: async () => {
//       const response = await fetch(
//         `https://api.weatherapi.com/v1/current.json?key=YOUR_API_KEY&q=${coords.lat},${coords.lon}`,
//       );
//       if (!response.ok) {
//         throw new Error("Failed to fetch weather data");
//       }
//       return response.json();
//     },
//   });
//   return { data, error, isLoading };
// }
