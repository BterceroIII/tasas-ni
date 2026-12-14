import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ingestionRunSchema, type StartIngestion } from "@/schema/ingestion";
import { api } from "@/services/api";

export const ingestionRunsQueryKey = ["ingestion-runs"] as const;

const withKey = (adminKey: string) => ({ "X-Admin-Key": adminKey });

export async function fetchIngestionRuns(adminKey: string) {
  const { data } = await api.get("/admin/ingestion-runs", {
    params: { limit: 100 },
    headers: withKey(adminKey),
  });
  return ingestionRunSchema.array().parse(data);
}

export async function startIngestion(adminKey: string, input: StartIngestion) {
  const { data } = await api.post("/admin/ingestion-runs", input, {
    headers: withKey(adminKey),
  });
  return ingestionRunSchema.parse(data);
}

export function useIngestionRuns(adminKey: string) {
  return useQuery({
    queryKey: ingestionRunsQueryKey,
    queryFn: () => fetchIngestionRuns(adminKey),
    refetchInterval: ({ state }) =>
      state.data?.some(({ status }) => status === "RUNNING") ? 2000 : false,
    staleTime: 0,
    gcTime: 0, // leaves nothing in memory after closing the page
  });
}

export function useStartIngestion(adminKey: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: StartIngestion) => startIngestion(adminKey, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ingestionRunsQueryKey }),
  });
}
