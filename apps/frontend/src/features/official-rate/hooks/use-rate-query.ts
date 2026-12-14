import { zodResolver } from "@hookform/resolvers/zod";
import { getRouteApi } from "@tanstack/react-router";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

import { today } from "@/lib/dates";
import {
  rateFormSchema,
  type RateFormInput,
  type RateQuery,
} from "@/schema/exchange-rates";

const route = getRouteApi("/");
const fields = rateFormSchema.shape;

/**
 * The URL holds the query, so it survives a visit to the document and can be
 * shared. The form only writes to it the fields that are valid.
 */
export function useRateQuery() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const query: RateQuery = {
    date: search.date ?? today(),
    currency: search.currency ?? "USD",
    amount: search.amount ?? 100,
    direction: search.direction ?? "to-cordobas",
  };

  const form = useForm<RateFormInput, unknown, RateQuery>({
    resolver: zodResolver(rateFormSchema),
    // On blur: a half-written date is not an error yet.
    mode: "onBlur",
    defaultValues: { ...query, amount: String(query.amount) },
  });

  useEffect(
    () =>
      form.subscribe({
        formState: { values: true },
        callback: ({ values }) =>
          void navigate({
            search: (previous) => ({ ...previous, ...validFields(values) }),
            replace: true,
            resetScroll: false,
          }),
      }),
    [form, navigate],
  );

  // An error leaves as soon as the value is right, without another blur.
  const values = useWatch({ control: form.control });
  const { errors } = form.formState;
  return {
    form,
    query,
    errors: {
      date: fields.date.safeParse(values.date).success
        ? undefined
        : errors.date,
      amount: fields.amount.safeParse(values.amount).success
        ? undefined
        : errors.amount,
    },
  };
}

function validFields(values: RateFormInput): Partial<RateQuery> {
  const date = fields.date.safeParse(values.date);
  const amount = fields.amount.safeParse(values.amount);
  return {
    currency: values.currency,
    direction: values.direction,
    ...(date.success && { date: date.data }),
    ...(amount.success && { amount: amount.data }),
  };
}
