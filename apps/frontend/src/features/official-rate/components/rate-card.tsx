import { Controller } from "react-hook-form";

import { DatePicker } from "@/components/shared/date-picker";
import { QueryError } from "@/components/shared/query-error";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { cordobasPerUnit } from "@/lib/money";
import { cn } from "@/lib/utils";
import { isNotFound } from "@/services/api";
import { useConversionRates } from "@/services/exchange-rates/exchange-rates.service";

import { useRateQuery } from "../hooks/use-rate-query";
import { AmountConverter } from "./amount-converter";
import { CurrencyCoverage } from "./currency-coverage";
import { CurrencySelect } from "./currency-select";
import { RateMissing } from "./rate-missing";
import { RateResult } from "./rate-result";

export function RateCard() {
  const { form, query, errors } = useRateQuery();
  const rates = useConversionRates(query.currency, query.date);

  const pickDate = (date: string) => {
    form.setValue("date", date);
    form.setFocus("date");
  };

  return (
    <Card>
      <CardContent className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-[11rem_minmax(0,18rem)]">
            <Controller
              control={form.control}
              name="date"
              render={({ field }) => (
                <Field data-invalid={!!errors.date}>
                  <FieldLabel htmlFor="date">Fecha</FieldLabel>
                  <DatePicker
                    id="date"
                    label="Fecha"
                    ref={field.ref}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={!!errors.date}
                    aria-describedby="date-error"
                  />
                  <FieldError id="date-error" errors={[errors.date]} />
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="currency"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="currency">Moneda</FieldLabel>
                  <CurrencySelect
                    id="currency"
                    ref={field.ref}
                    value={field.value}
                    onChange={field.onChange}
                  />
                  <CurrencyCoverage code={query.currency} />
                </Field>
              )}
            />
          </div>

          {errors.date ? (
            <p className="text-muted-foreground">
              Corrige la fecha para ver la tasa.
            </p>
          ) : (
            <div
              aria-busy={rates.isFetching}
              className={cn(
                "transition-opacity",
                rates.isPlaceholderData && "opacity-60",
              )}
            >
              {rates.isPending && <Skeleton className="h-36 w-full max-w-lg" />}
              {isNotFound(rates.error) ? (
                <RateMissing
                  code={query.currency}
                  date={query.date}
                  onUseDate={pickDate}
                />
              ) : (
                rates.isError && (
                  <QueryError
                    error={rates.error}
                    onRetry={() => void rates.refetch()}
                  />
                )
              )}
              {rates.data && <RateResult {...rates.data} />}
            </div>
          )}
        </div>

        <AmountConverter
          form={form}
          error={errors.amount}
          query={query}
          perUnit={
            rates.data && !rates.isPlaceholderData && !errors.date
              ? cordobasPerUnit(
                  rates.data.rate,
                  Number(rates.data.official.rate),
                )
              : undefined
          }
        />
      </CardContent>
    </Card>
  );
}
