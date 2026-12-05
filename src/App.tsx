import { Suspense, useState } from "react";
// import type { JSX } from "react/jsx-runtime";
// import { getWeather } from "./api";
import { useSuspenseQuery } from "@tanstack/react-query";
// import { useSuspenseQuery } from "@tanstack/react-query";
import "./App.css";
// import Card from "./components/cards/Card";
import Map from "./components/Map";
import CurrentWeather from "./components/cards/CurrentWeather";
import DailyForecast from "./components/cards/DailyForecast";
import HourlyForecast from "./components/cards/HourlyForecast";
import AdditionalInfo from "./components/cards/AdditionalInfo";
import LocationDropdown from "./components/dropdowns/LocationDropdown";
// import type { Geocode } from "./schemas/geocodeSchema";
import type { Coords } from "./types";
import { getGeocode } from "../api/api";
import MapTypeDropdown from "./components/dropdowns/MapTypeDropdown";
import MapLegend from "./components/MapLegend";
import CurrentSkeleton from "./components/skeletons/CurrentSkeleton";
import DailySkeleton from "./components/skeletons/DailySkeleton";
import HourlySkeleton from "./components/skeletons/HourlySkeleton";
import AdditionalInfoSkeleton from "./components/skeletons/AdditionalInfoSkeleton";
import SidePanel from "./components/SidePanel";
import { X, SquareMenu } from "lucide-react";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { ErrorBoundary } from "react-error-boundary";
import ErrorComponent from "./components/cards/ErrorFallback";

export const App = () => {
  // const { data } = useSuspenseQuery({
  //   queryKey: ["weather"],
  //   queryFn: () => getWeather({ lat: 50, lon: 50 }) as Promise<unknown>,
  // });

  const [coordinates, setCoords] = useState<Coords>({
    lat: 50,
    lon: 50,
  });

  const [location, setLocation] = useState<string>("London");

  const [searchQuery, setSearchQuery] = useState<string>("");

  const [searched, setSearched] = useState<boolean>(false);

  const [mapType, setMapType] = useState<string>("clouds_new");

  const [isSidePanelOpen, setIsSidePanelOpen] = useState<boolean>(false);

  // Tanstack React Query for fetching geocode data based on the location
  const { data: geocodeData } = useSuspenseQuery({
    queryKey: ["geocode", location],
    queryFn: () => getGeocode({ cityName: location }),
  });

  function resetSearch() {
    setSearchQuery("");
    setSearched(false);
    setLocation("London");
  }

  // console.log("Location data:", data);

  // Function to handle map click events and set the coordinates - passed down as props
  const onMapClick = (lat: number, lon: number) => {
    setCoords({ lat, lon });
    setLocation("custom");
  };

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearched(false);
    const query = searchQuery.trim();
    if (query === "") return;
    console.log("Searched for:", query);
    setLocation(query);
    setSearched(true);
  }

  function clearSearch() {
    setSearchQuery("");
    setSearched(false);
  }

  const isCustomLocation = location === "custom" || searched;

  const coords =
    location === "custom"
      ? coordinates
      : { lat: geocodeData?.[0].lat ?? 0, lon: geocodeData?.[0].lon ?? 0 };

  return (
    <>
      <div className="flex flex-col gap-4 p-8">
        {/* <Card title="Current weather">
          {JSON.stringify(data?.current, null, 2)}
        </Card> */}
        <div className="flex gap-4 items-end">
          <div className="flex gap-2 flex-col w-64">
            <h1>Search</h1>
            <form className="w-full" onSubmit={handleSearch}>
              <div className="relative w-full">
                <Input
                  className="pr-10"
                  aria-label="Search for a location"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search for a location"
                />
                {searchQuery !== "" && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Clear search"
                    className="absolute right-0.5 top-1/2 -translate-y-1/2"
                    onClick={clearSearch}
                    disabled={searchQuery === ""}
                  >
                    <X />
                  </Button>
                )}
              </div>
            </form>
          </div>
          <div className="flex gap-2 flex-col">
            <h1>Popular cities</h1>
            <LocationDropdown
              location={location}
              setLocation={setLocation}
              isDisabled={isCustomLocation}
            />
          </div>
          <div className="flex gap-2 flex-col">
            <h1>Map type</h1>
            <MapTypeDropdown mapType={mapType} setMapType={setMapType} />
          </div>
          <button onClick={() => setIsSidePanelOpen(!isSidePanelOpen)}>
            <SquareMenu />
          </button>
        </div>
        <div className="relative w-full">
          <Map coords={coords} onMapClick={onMapClick} mapType={mapType} />
          <MapLegend mapType={mapType} />
        </div>
        <ErrorBoundary
          resetKeys={[searchQuery]}
          onReset={resetSearch}
          fallbackRender={({ resetErrorBoundary }) => (
            <ErrorComponent resetErrorBoundary={resetErrorBoundary} />
          )}
        >
          <Suspense
            fallback={
              <>
                <CurrentSkeleton />
                <DailySkeleton />
                <HourlySkeleton />
                <AdditionalInfoSkeleton />
              </>
            }
          >
            <CurrentWeather
              title={
                location === "custom"
                  ? `Current weather`
                  : `Current weather for ${location}`
              }
              coords={coords}
            />
            <DailyForecast title="Daily forecast" coords={coords} />
            <HourlyForecast title="Hourly forecast" coords={coords} />
            <AdditionalInfo title="Additional info" coords={coords} />
          </Suspense>
        </ErrorBoundary>

        {/* <pre>{JSON.stringify(data, null, 2)}</pre> */}
      </div>
      <SidePanel
        coords={coords}
        isSidePanelOpen={isSidePanelOpen}
        setIsSidePanelOpen={setIsSidePanelOpen}
      />
    </>
  );
};
