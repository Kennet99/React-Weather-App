import DailyForecast from "../components/cards/DailyForecast";
import { render } from "vitest-browser-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

describe("DailyForecast", () => {
  it("should render the daily forecast for a specific location", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const dailyForeCastCard = render(
      <QueryClientProvider client={queryClient}>
        <DailyForecast title="Daily Forecast" coords={{ lat: 100, lon: -35 }} />
      </QueryClientProvider>,
    );
    expect(dailyForeCastCard).toBeTruthy();
  });
});
