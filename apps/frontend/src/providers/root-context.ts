import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

export function getContext() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 2,
        // Asking again does not fix a 4xx answer.
        retry: (count, error) =>
          count < 1 &&
          !(isAxiosError(error) && (error.response?.status ?? 500) < 500),
        refetchOnWindowFocus: false,
      },
    },
  });

  return {
    queryClient,
  };
}

export type RootProviderContext = ReturnType<typeof getContext>;
