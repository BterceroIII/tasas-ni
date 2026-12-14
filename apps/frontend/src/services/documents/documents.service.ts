import { useQuery } from "@tanstack/react-query";

import { documentSchema } from "@/schema/documents";
import { api } from "@/services/api";

export async function fetchDocument(id: string) {
  const { data } = await api.get(`/documents/${encodeURIComponent(id)}`);
  return documentSchema.parse(data);
}

export function useDocument(id: string) {
  return useQuery({
    queryKey: ["documents", id],
    queryFn: () => fetchDocument(id),
  });
}
