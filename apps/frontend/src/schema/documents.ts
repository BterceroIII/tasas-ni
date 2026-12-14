import { z } from "zod";

export const documentSchema = z.object({
  id: z.uuid(),
  source: z.enum(["BCN_SOAP", "BCN_DAILY_PDF"]),
  logicalKey: z.string(),
  version: z.number(),
  url: z.string(),
  sha256: z.string(),
  sizeBytes: z.number(),
  contentType: z.string(),
  downloadedAt: z.iso.datetime(),
});
export type SourceDocument = z.infer<typeof documentSchema>;
