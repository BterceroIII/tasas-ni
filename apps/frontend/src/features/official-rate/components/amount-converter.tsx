import {
  Controller,
  type FieldError as FormError,
  type UseFormReturn,
} from "react-hook-form";

import { CopyButton } from "@/components/shared/copy-button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMoney } from "@/lib/money";
import type { RateFormInput, RateQuery } from "@/schema/exchange-rates";

type AmountConverterProps = {
  form: UseFormReturn<RateFormInput, unknown, RateQuery>;
  error?: FormError;
  query: RateQuery;
  /** Córdobas for one unit. Missing while there is no rate to use. */
  perUnit?: number;
};

export function AmountConverter({
  form,
  error,
  query: { amount, currency, direction },
  perUnit,
}: AmountConverterProps) {
  const isToCordobas = direction === "to-cordobas";
  const [from, to] = isToCordobas ? [currency, "C$"] : ["C$", currency];
  const total =
    perUnit && !error
      ? isToCordobas
        ? amount * perUnit
        : amount / perUnit
      : undefined;

  return (
    <section
      aria-labelledby="converter-title"
      className="space-y-5 border-t pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12"
    >
      <h2 id="converter-title" className="font-semibold">
        Convertir un monto con esta tasa
      </h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
        <Field data-invalid={!!error}>
          <FieldLabel htmlFor="amount">Monto</FieldLabel>
          <Input
            id="amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            aria-invalid={!!error}
            aria-describedby="amount-error"
            {...form.register("amount")}
          />
          <FieldError id="amount-error" errors={[error]} />
        </Field>
        <Controller
          control={form.control}
          name="direction"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="direction">Convertir</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="direction" ref={field.ref}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="to-cordobas">
                    De {currency} a C$
                  </SelectItem>
                  <SelectItem value="from-cordobas">
                    De C$ a {currency}
                  </SelectItem>
                </SelectContent>
              </Select>
            </Field>
          )}
        />
      </div>
      {total !== undefined && (
        <div className="space-y-3">
          <output className="block">
            <span className="block text-sm text-muted-foreground tabular-nums">
              {from} {formatMoney(amount)} son
            </span>
            <span className="block text-2xl font-semibold break-words tabular-nums">
              {to} {formatMoney(total)}
            </span>
          </output>
          <CopyButton value={total.toFixed(2)} label="Copiar monto" />
        </div>
      )}
    </section>
  );
}
