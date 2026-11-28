import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as geocode } from "../api/geocode";
import { GET as airPollution } from "../api/air-pollution";
import { getGeocode, getAirPollution } from "../src/API";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("API clients", () => {
  it("requests and validates geocoding results", async () => {
    const data = [{ name: "London", lat: 51.5, lon: -0.1, country: "GB" }];
    const fetchMock = vi.fn().mockResolvedValue(Response.json(data));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getGeocode({ cityName: "London & area" })).resolves.toEqual(
      data,
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/geocode?cityName=London+%26+area&limit=1",
    );
  });

  it("requests air pollution data and surfaces HTTP errors", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 502 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getAirPollution({ lat: 51.5, lon: -0.1 })).rejects.toThrow(
      "Air pollution request failed: 502",
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/air-pollution?lat=51.5&lon=-0.1",
    );
  });

  it("validates the air pollution response", async () => {
    const data = {
      coord: { lat: 0, lon: 0 },
      list: [
        {
          dt: 1,
          main: { aqi: 2 },
          components: {
            co: 1,
            no: 2,
            no2: 3,
            o3: 4,
            so2: 5,
            pm2_5: 6,
            pm10: 7,
            nh3: 8,
          },
        },
      ],
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(data)));

    await expect(getAirPollution({ lat: 0, lon: 0 })).resolves.toEqual(data);
  });
});

describe("Vercel API functions", () => {
  it("forwards geocoding requests using the server-side key", async () => {
    vi.stubEnv("OPENWEATHER_API_KEY", "test-key");
    const fetchMock = vi.fn().mockResolvedValue(Response.json([]));
    vi.stubGlobal("fetch", fetchMock);

    const response = await geocode(
      new Request(
        "http://localhost/api/geocode?cityName=London%20%26%20area&limit=2",
      ),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.origin + url.pathname).toBe(
      "https://api.openweathermap.org/geo/1.0/direct",
    );
    expect(url.searchParams.get("q")).toBe("London & area");
    expect(url.searchParams.get("limit")).toBe("2");
    expect(url.searchParams.get("appid")).toBe("test-key");
  });

  it("forwards valid air pollution coordinates", async () => {
    vi.stubEnv("OPENWEATHER_API_KEY", "test-key");
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ list: [] }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await airPollution(
      new Request("http://localhost/api/air-pollution?lat=-90&lon=180"),
    );

    expect(response.status).toBe(200);
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.origin + url.pathname).toBe(
      "https://api.openweathermap.org/data/2.5/air_pollution",
    );
    expect(url.searchParams.get("lat")).toBe("-90");
    expect(url.searchParams.get("lon")).toBe("180");
    expect(url.searchParams.get("appid")).toBe("test-key");
  });

  it("rejects invalid parameters without calling OpenWeather", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(
      (
        await geocode(
          new Request("http://localhost/api/geocode?cityName=&limit=1"),
        )
      ).status,
    ).toBe(400);
    expect(
      (
        await geocode(
          new Request("http://localhost/api/geocode?cityName=London&limit=6"),
        )
      ).status,
    ).toBe(400);
    expect(
      (
        await airPollution(
          new Request("http://localhost/api/air-pollution?lat=91&lon=0"),
        )
      ).status,
    ).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not return upstream error details", async () => {
    vi.stubEnv("OPENWEATHER_API_KEY", "test-key");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("test-key", { status: 401 })),
    );
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await airPollution(
      new Request("http://localhost/api/air-pollution?lat=0&lon=0"),
    );

    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain("test-key");
  });
});
