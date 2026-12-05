import {
  weatherSchema,
  type WeatherSchema,
} from "../src/schemas/weatherSchema";
import { GeocodeSchema, type Geocode } from "../src/schemas/geocodeSchema";
import {
  AirPollutionSchema,
  type AirPollution,
} from "../src/schemas/airPollutionSchema";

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

// New function to take in query parameters and fetch weather data from the API
async function fetchWeather(params: Record<string, string>) {
  const response = await fetch(`/api/weather?${new URLSearchParams(params)}`);
  if (!response.ok) {
    throw new Error(`Weather request failed (${response.status})`);
  }
  return response.json();
}

export async function getWeather({ lat, lon }: Coords): Promise<WeatherSchema> {
  /*const result = await fetch(
      `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=minutely,alerts&appid=${API_Key}&units=metric`,
    );*/
  const data = await fetchWeather({
    type: "weather",
    lat: String(lat),
    lon: String(lon),
  });
  return weatherSchema.parse(data);
}

export async function getGeocode({
  cityName,
  limit = 1,
}: GeocodeParams): Promise<Geocode> {
  /*const result = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=${limit}&appid=${API_Key}`,
    );*/
  const data = await fetchWeather({
    type: "geocode",
    q: cityName,
    limit: String(limit),
  });
  return GeocodeSchema.parse(data);
}

export async function getAirPollution({
  lat,
  lon,
}: Coords): Promise<AirPollution> {
  /*const result = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_Key}`,
    );*/
  const data = await fetchWeather({
    type: "pollution",
    lat: String(lat),
    lon: String(lon),
  });
  return AirPollutionSchema.parse(data);
}
