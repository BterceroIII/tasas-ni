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

const currencyCode = z.string().regex(/^[A-Z]{3}$/);

const publishedDate = z.iso
  .date("Escribe la fecha así: 15/03/2019")
  .refine((date) => date >= FIRST_DATE, "Los datos empiezan en 2012")
  .refine((date) => date <= today(), "La fecha no puede ser futura");

const MAX_AMOUNT = 1e12;
const directionSchema = z.enum(["to-cordobas", "from-cordobas"]);
export type Direction = z.infer<typeof directionSchema>;

/** Fields of the form. The amount is text while the user types. */
export const rateFormSchema = z.object({
  date: publishedDate,
  currency: z.string(),
  amount: z
    .string()
    .min(1, "Escribe un monto")
    .pipe(
      z.coerce
        .number<string>("Escribe un monto")
        .positive("El monto debe ser mayor que 0")
        .max(MAX_AMOUNT, "El monto es demasiado grande"),
    ),
  direction: directionSchema,
});
export type RateFormInput = z.input<typeof rateFormSchema>;
export type RateQuery = z.output<typeof rateFormSchema>;

/** The same query in the URL. A wrong value counts as missing. */
export const rateSearchSchema = z.object({
  date: publishedDate.optional().catch(undefined),
  currency: currencyCode.optional().catch(undefined),
  amount: z.number().positive().max(MAX_AMOUNT).optional().catch(undefined),
  direction: directionSchema.optional().catch(undefined),
});

/** Names the rate that led to a document. */
export const documentSearchSchema = z.object({
  code: currencyCode.optional().catch(undefined),
  date: publishedDate.optional().catch(undefined),
});

/** Range in the URL. A wrong value falls back to the last 90 days. */
export const rangeSearchSchema = z.object({
  from: publishedDate.default(() => daysAgo(90)).catch(() => daysAgo(90)),
  to: publishedDate.default(today).catch(today),
});
export type DateRange = z.infer<typeof rangeSearchSchema>;
