import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  startIngestionSchema,
  type StartIngestion,
  type StartIngestionInput,
} from "@/schema/ingestion";
import { getApiErrorMessage } from "@/services/api";
import { useStartIngestion } from "@/services/ingestion/ingestion.service";

export function useStartIngestionForm(adminKey: string) {
  const { mutateAsync } = useStartIngestion(adminKey);
  const form = useForm<StartIngestionInput, unknown, StartIngestion>({
    resolver: zodResolver(startIngestionSchema),
    defaultValues: { source: "BCN_SOAP", from: "", to: "" },
  });

  const onSubmit = form.handleSubmit(async (input) => {
    try {
      await mutateAsync(input);
    } catch (error) {
      form.setError("root", { message: getApiErrorMessage(error) });
    }
  });

  return { form, onSubmit };
}
