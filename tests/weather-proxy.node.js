import { after, afterEach, before, mock, test } from "node:test";
import assert from "node:assert/strict";
import { createServer, request } from "node:http";
import handler from "../api/weather.ts";

const server = createServer(handler);
const originalKey = process.env.OPENWEATHER_API_KEY;
let port;

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  port = server.address().port;
});

after(async () => {
  if (originalKey === undefined) delete process.env.OPENWEATHER_API_KEY;
  else process.env.OPENWEATHER_API_KEY = originalKey;
  await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
});

afterEach(() => mock.restoreAll());

function call(path, method = "GET") {
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, path, method }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks),
      }));
    });
    req.on("error", reject);
    req.end();
  });
}

test("proxies weather and geocoding with a server-side key and encoded parameters", async () => {
  process.env.OPENWEATHER_API_KEY = "test-secret";
  const fetchMock = mock.method(globalThis, "fetch", async () =>
    new Response('{"ok":true}', { status: 200 }),
  );
  const weather = await call("/api/weather?type=weather&lat=51.5&lon=-0.1");
  assert.equal(weather.status, 200);
  assert.equal(weather.body.toString(), '{"ok":true}');
  const url = fetchMock.mock.calls[0].arguments[0];
  assert.equal(url.origin, "https://api.openweathermap.org");
  assert.equal(url.pathname, "/data/3.0/onecall");
  assert.equal(url.searchParams.get("appid"), "test-secret");
  assert.equal(url.searchParams.get("units"), "metric");
  assert.equal(weather.body.includes("test-secret"), false);

  const geocode = await call("/api/weather?type=geocode&q=St%20John%27s%20%26%20Area");
  assert.equal(geocode.status, 200);
  const geocodeUrl = fetchMock.mock.calls[1].arguments[0];
  assert.equal(geocodeUrl.pathname, "/geo/1.0/direct");
  assert.equal(geocodeUrl.searchParams.get("q"), "St John's & Area");

  const pollution = await call("/api/weather?type=pollution&lat=0&lon=0");
  assert.equal(pollution.status, 200);
  assert.equal(fetchMock.mock.calls[2].arguments[0].pathname, "/data/2.5/air_pollution");
});

test("returns map tile bytes and cache headers", async () => {
  process.env.OPENWEATHER_API_KEY = "test-secret";
  const bytes = Uint8Array.from([137, 80, 78, 71]);
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response(bytes));
  const result = await call("/api/weather?type=tile&layer=wind_new&z=2&x=3&y=0");
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, Buffer.from(bytes));
  assert.equal(result.headers["content-type"], "image/png");
  assert.match(result.headers["cache-control"], /s-maxage=600/);
  assert.equal(fetchMock.mock.calls[0].arguments[0].pathname, "/map/wind_new/2/3/0.png");
});

test("rejects invalid requests without calling OpenWeather", async () => {
  process.env.OPENWEATHER_API_KEY = "test-secret";
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response());
  for (const path of [
    "/api/weather?type=weather&lat=91&lon=0",
    "/api/weather?type=pollution&lat=&lon=0",
    "/api/weather?type=geocode&q=London&limit=6",
    "/api/weather?type=tile&layer=bad&z=2&x=0&y=0",
    "/api/weather?type=tile&layer=wind_new&z=2&x=4&y=0",
    "/api/weather?type=other",
  ]) {
    assert.equal((await call(path)).status, 400, path);
  }
  assert.equal((await call("/api/weather?type=geocode&q=London", "POST")).status, 405);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("reports configuration and upstream failures without exposing the key", async () => {
  delete process.env.OPENWEATHER_API_KEY;
  const fetchMock = mock.method(globalThis, "fetch", async () =>
    new Response("test-secret", { status: 401 }),
  );
  assert.equal((await call("/api/weather?type=geocode&q=London")).status, 500);
  assert.equal(fetchMock.mock.callCount(), 0);

  process.env.OPENWEATHER_API_KEY = "test-secret";
  const result = await call("/api/weather?type=geocode&q=London");
  assert.equal(result.status, 502);
  assert.equal(result.body.includes("test-secret"), false);
});
