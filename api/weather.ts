import type { IncomingMessage, ServerResponse } from "node:http";

const layers = new Set([
  "clouds_new",
  "precipitation_new",
  "pressure_new",
  "wind_new",
  "temp_new",
]);

function error(res: ServerResponse, status: number, message: string) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: message }));
}

function coordinate(value: string | null, max: number) {
  if (value === null || value.trim() === "") return false;
  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= max;
}

function upstreamUrl(params: URLSearchParams): URL | undefined {
  const type = params.get("type");
  if (type === "weather" || type === "pollution") {
    const lat = params.get("lat");
    const lon = params.get("lon");
    if (!coordinate(lat, 90) || !coordinate(lon, 180)) return;
    const url = new URL(
      type === "weather"
        ? "https://api.openweathermap.org/data/3.0/onecall"
        : "https://api.openweathermap.org/data/2.5/air_pollution",
    );
    url.searchParams.set("lat", lat!);
    url.searchParams.set("lon", lon!);
    if (type === "weather") {
      url.searchParams.set("exclude", "minutely,alerts");
      url.searchParams.set("units", "metric");
    }
    return url;
  }
  if (type === "geocode") {
    const city = params.get("q")?.trim();
    const limit = params.get("limit") ?? "1";
    if (!city || city.length > 200 || !/^[1-5]$/.test(limit)) return;
    const url = new URL("https://api.openweathermap.org/geo/1.0/direct");
    url.searchParams.set("q", city);
    url.searchParams.set("limit", limit);
    return url;
  }
  if (type === "tile") {
    const layer = params.get("layer");
    const z = params.get("z");
    const x = params.get("x");
    const y = params.get("y");
    if (
      !layer || !layers.has(layer) ||
      !z || !x || !y ||
      !/^\d{1,2}$/.test(z) || !/^\d{1,7}$/.test(x) || !/^\d{1,7}$/.test(y)
    ) return;
    const zoom = Number(z);
    if (zoom > 22 || Number(x) >= 2 ** zoom || Number(y) >= 2 ** zoom) return;
    return new URL(
      `https://tile.openweathermap.org/map/${layer}/${zoom}/${Number(x)}/${Number(y)}.png`,
    );
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return error(res, 405, "Method not allowed");
  }
  const params = new URL(req.url ?? "/", "http://localhost").searchParams;
  const url = upstreamUrl(params);
  if (!url) return error(res, 400, "Invalid weather request");

  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) {
    console.error("OPENWEATHER_API_KEY is not configured");
    return error(res, 500, "Weather service is not configured");
  }
  url.searchParams.set("appid", key);

  try {
    const response = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      console.error(`OpenWeather request failed with status ${response.status}`);
      return error(res, 502, "Weather service request failed");
    }
    const tile = params.get("type") === "tile";
    res.setHeader("Content-Type", tile ? "image/png" : "application/json");
    if (tile) res.setHeader("Cache-Control", "public, max-age=300, s-maxage=600");
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    console.error("OpenWeather request failed");
    return error(res, 502, "Weather service request failed");
  }
}
