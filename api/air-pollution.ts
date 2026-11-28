export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const lat = params.get("lat");
  const lon = params.get("lon");

  if (
    !lat?.trim() ||
    !lon?.trim() ||
    !Number.isFinite(Number(lat)) ||
    !Number.isFinite(Number(lon)) ||
    Math.abs(Number(lat)) > 90 ||
    Math.abs(Number(lon)) > 180
  ) {
    return Response.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) {
    console.error("OPENWEATHER_API_KEY is not configured");
    return Response.json({ error: "Server configuration error" }, { status: 500 });
  }

  const url = new URL("https://api.openweathermap.org/data/2.5/air_pollution");
  url.search = new URLSearchParams({ lat, lon, appid: key }).toString();

  const upstream = await fetch(url);
  if (!upstream.ok) {
    console.error("OpenWeather air pollution request failed:", upstream.status);
    return Response.json({ error: "Air pollution service failed" }, { status: 502 });
  }

  return Response.json(await upstream.json());
}
