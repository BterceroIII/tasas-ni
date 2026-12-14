import { Controller } from "react-hook-form";

import { QueryError } from "@/components/shared/query-error";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { FIRST_DATE, today } from "@/lib/dates";
import { cordobasPerUnit, currencyName } from "@/lib/money";
import { cn } from "@/lib/utils";
import { isNotFound } from "@/services/api";
import { useConversionRates } from "@/services/exchange-rates/exchange-rates.service";
import { useCurrencyCodes } from "@/services/series/series.service";

import { useRateQuery } from "../hooks/use-rate-query";
import { AmountConverter } from "./amount-converter";
import { CurrencyCoverage } from "./currency-coverage";
import { RateMissing } from "./rate-missing";
import { RateResult } from "./rate-result";

export function RateCard() {
  const { form, query, errors } = useRateQuery();
  const { data: codes = [query.currency] } = useCurrencyCodes();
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
            <Field data-invalid={!!errors.date}>
              <FieldLabel htmlFor="date">Fecha</FieldLabel>
              <Input
                id="date"
                type="date"
                min={FIRST_DATE}
                max={today()}
                aria-invalid={!!errors.date}
                aria-describedby="date-error"
                {...form.register("date")}
              />
              <FieldError id="date-error" errors={[errors.date]} />
            </Field>
            <Controller
              control={form.control}
              name="currency"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="currency">Moneda</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="currency" ref={field.ref}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {codes.map((code) => (
                        <SelectItem key={code} value={code}>
                          {code} · {currencyName(code)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
