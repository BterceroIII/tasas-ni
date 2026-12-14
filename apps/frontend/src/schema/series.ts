import { z } from "zod";

export const seriesSchema = z.object({
  code: z.string(),
  name: z.string(),
  unit: z.string(),
  category: z.enum(["OFFICIAL_RATE", "FOREIGN_CURRENCY"]),
});
export type Series = z.infer<typeof seriesSchema>;
