import { z } from "zod";

const sourceSchema = z.enum(["BCN_SOAP", "BCN_DAILY_PDF", "LOCAL_PDF_FOLDER"]);
export type IngestionSource = z.infer<typeof sourceSchema>;

export const ingestionRunSchema = z.object({
  id: z.uuid(),
  source: sourceSchema,
  status: z.enum(["RUNNING", "SUCCESS", "NO_PUBLICATION", "BLOCKED", "FAILED"]),
  startedAt: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(),
  newRecords: z.number(),
  error: z.string().nullable(),
});
export type IngestionRun = z.infer<typeof ingestionRunSchema>;

export const adminKeySchema = z.object({
  adminKey: z.string().trim().min(1, "Escribe la clave"),
});
export type AdminKeyInput = z.infer<typeof adminKeySchema>;

const optionalDate = z.iso.date().or(z.literal(""));

export const startIngestionSchema = z
  .object({ source: sourceSchema, from: optionalDate, to: optionalDate })
  .refine(({ from, to }) => !from || !to || from <= to, {
    path: ["to"],
    message: "Debe ser igual o posterior a la primera fecha",
  })
  // Only the daily PDF accepts dates, and the API rejects empty ones.
  .transform(({ source, from, to }) =>
    source === "BCN_DAILY_PDF"
      ? { source, from: from || undefined, to: to || undefined }
      : { source },
  );
export type StartIngestionInput = z.input<typeof startIngestionSchema>;
export type StartIngestion = z.output<typeof startIngestionSchema>;
