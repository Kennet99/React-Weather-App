import { weatherSchema, type WeatherSchema } from "./schemas/weatherSchema";
import { GeocodeSchema, type Geocode } from "./schemas/geocodeSchema";
import {
  AirPollutionSchema,
  type AirPollution,
} from "./schemas/airPollutionSchema";

type Coords = {
  lat: number;
  lon: number;
};

type GeocodeParams = {
  cityName: string;
  stateCode?: string;
  countryCode?: string;
  limit?: number;
};

const API_Key = import.meta.env.VITE_API_KEY;

export async function getWeather({ lat, lon }: Coords): Promise<WeatherSchema> {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lon) });
  const result = await fetch(`/api/weather?${params}`);

  if (!result.ok) {
    throw new Error(`Weather request failed: ${result.status}`);
  }

  return weatherSchema.parse(await result.json());
}

export async function getGeocode({
  cityName,
  limit = 1,
}: GeocodeParams): Promise<Geocode | undefined> {
  try {
    const result = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=${limit}&appid=${API_Key}`,
    );
    const data = await result.json();
    // console.log(data);
    console.log("Geocode data:", GeocodeSchema.parse(data));
    return GeocodeSchema.parse(data);
  } catch (error) {
    console.error("Error fetching geocode data:", error);
  }
}

export async function getAirPollution({
  lat,
  lon,
}: Coords): Promise<AirPollution | undefined> {
  try {
    const result = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_Key}`,
    );
    const data = await result.json();
    console.log("Air pollution data:", AirPollutionSchema.parse(data));
    return AirPollutionSchema.parse(data);
  } catch (error) {
    console.error("Error fetching air pollution data:", error);
  }
}
