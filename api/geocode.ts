export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const cityName = params.get("cityName")?.trim();
  const limit = params.get("limit") ?? "1";

  if (!cityName || !/^[1-5]$/.test(limit)) {
    return Response.json({ error: "Invalid location or limit" }, { status: 400 });
  }

  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) {
    console.error("OPENWEATHER_API_KEY is not configured");
    return Response.json({ error: "Server configuration error" }, { status: 500 });
  }

  const url = new URL("https://api.openweathermap.org/geo/1.0/direct");
  url.search = new URLSearchParams({ q: cityName, limit, appid: key }).toString();

  const upstream = await fetch(url);
  if (!upstream.ok) {
    console.error("OpenWeather geocoding request failed:", upstream.status);
    return Response.json({ error: "Geocoding service failed" }, { status: 502 });
  }

  return Response.json(await upstream.json());
}
