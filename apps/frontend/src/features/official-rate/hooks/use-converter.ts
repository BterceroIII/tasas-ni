import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { today } from "@/lib/dates";
import { cordobasPerUnit } from "@/lib/money";
import {
  converterSchema,
  type Conversion,
  type ConverterInput,
} from "@/schema/exchange-rates";
import { useConversionRates } from "@/services/exchange-rates/exchange-rates.service";

/** Converts while the user types. Only a new date or currency calls the API. */
export function useConverter() {
  const form = useForm<ConverterInput, unknown, Conversion>({
    resolver: zodResolver(converterSchema),
    mode: "onChange",
    defaultValues: {
      amount: "100",
      currency: "USD",
      date: today(),
      direction: "to-cordobas",
    },
  });
  const values = useWatch({ control: form.control }) as ConverterInput;
  const parsed = converterSchema.safeParse(values);
  const query = useConversionRates(
    values.currency,
    values.date,
    parsed.success,
  );

  if (!parsed.success || !query.data) return { form, query, result: null };

  const { amount, currency, direction } = parsed.data;
  const perUnit = cordobasPerUnit(
    query.data.rate,
    Number(query.data.official.rate),
  );
  const isToCordobas = direction === "to-cordobas";
  return {
    form,
    query,
    result: {
      value: isToCordobas ? amount * perUnit : amount / perUnit,
      currency: isToCordobas ? "NIO" : currency,
      source: currency,
      perUnit,
      documentId: query.data.rate.documentId,
    },
  };
}
