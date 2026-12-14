import { z } from "zod";

import { FIRST_DATE, daysAgo, today } from "@/lib/dates";

/** Decimals arrive as text so they keep their 4 digits. */
const decimal = z.string().regex(/^\d+\.\d{4}$/);

export const officialRateSchema = z.object({
  date: z.iso.date(),
  rate: decimal,
  documentId: z.uuid(),
});
export type OfficialRate = z.infer<typeof officialRateSchema>;

export const currencyRateSchema = z.object({
  code: z.string(),
  date: z.iso.date(),
  unit: z.string(),
  buy: decimal,
  sell: decimal.nullable(),
  documentId: z.uuid(),
});
export type CurrencyRate = z.infer<typeof currencyRateSchema>;

const publishedDate = z.iso
  .date("Escribe una fecha")
  .refine((date) => date >= FIRST_DATE, "Los datos empiezan en 2012")
  .refine((date) => date <= today(), "La fecha no puede ser futura");

export const converterSchema = z.object({
  amount: z.coerce
    .number<string>("Escribe un monto")
    .positive("El monto debe ser mayor que 0")
    .max(1e12, "El monto es demasiado grande"),
  currency: z.string(),
  date: publishedDate,
  direction: z.enum(["to-cordobas", "from-cordobas"]),
});
export type ConverterInput = z.input<typeof converterSchema>;
export type Conversion = z.output<typeof converterSchema>;

/** Range in the URL. A wrong value falls back to the last 90 days. */
export const rangeSearchSchema = z.object({
  from: publishedDate.default(() => daysAgo(90)).catch(() => daysAgo(90)),
  to: publishedDate.default(today).catch(today),
});
export type DateRange = z.infer<typeof rangeSearchSchema>;
