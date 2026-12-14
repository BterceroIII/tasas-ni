import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { adminKeySchema, type AdminKeyInput } from "@/schema/ingestion";
import { getApiErrorMessage } from "@/services/api";
import { fetchIngestionRuns } from "@/services/ingestion/ingestion.service";

/** Checks the key against the API before it opens the panel. */
export function useAdminKeyForm(onValidKey: (adminKey: string) => void) {
  const form = useForm<AdminKeyInput>({
    resolver: zodResolver(adminKeySchema),
    defaultValues: { adminKey: "" },
  });

  const onSubmit = form.handleSubmit(async ({ adminKey }) => {
    try {
      await fetchIngestionRuns(adminKey);
      onValidKey(adminKey);
    } catch (error) {
      form.setError("adminKey", { message: getApiErrorMessage(error) });
    }
  });

  return { form, onSubmit };
}
