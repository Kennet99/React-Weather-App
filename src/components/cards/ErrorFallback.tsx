// Taken from https://www.youtube.com/watch?v=OQQAv8t3bfc
import { useQueryClient } from "@tanstack/react-query";

type FallbackProps = {
  error?: Error;
  resetErrorBoundary: () => void;
};

export default function ErrorComponent({ resetErrorBoundary }: FallbackProps) {
  const queryClient = useQueryClient();

  const resetQueries = (resetErrorBoundary: () => void) => {
    queryClient.resetQueries();
    resetErrorBoundary();
  };

  return (
    <div>
      <p>Something went wrong</p>
      <button onClick={() => resetQueries(resetErrorBoundary)}>Reset</button>
    </div>
  );
}
