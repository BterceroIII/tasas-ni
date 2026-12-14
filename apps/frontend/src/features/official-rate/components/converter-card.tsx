import { Controller } from "react-hook-form";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FIRST_DATE, today } from "@/lib/dates";
import { currencyName } from "@/lib/money";
import { useCurrencyCodes } from "@/services/series/series.service";

import { useConverter } from "../hooks/use-converter";
import { ConverterResult } from "./converter-result";

export function ConverterCard() {
  const { form, query, result } = useConverter();
  const { data: codes = ["USD"] } = useCurrencyCodes();
  const { errors } = form.formState;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Convertir un monto</h2>
        </CardTitle>
        <CardDescription>
          Usa la tasa de la fecha que elijas, desde 2012.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={(event) => event.preventDefault()}>
          <FieldGroup className="gap-4">
            <Controller
              control={form.control}
              name="direction"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="direction">Convertir</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="direction">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="to-cordobas">A córdobas</SelectItem>
                      <SelectItem value="from-cordobas">
                        Desde córdobas
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="currency"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="currency">Moneda</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="currency">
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
                </Field>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.amount}>
                <FieldLabel htmlFor="amount">Monto</FieldLabel>
                <Input
                  id="amount"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  aria-invalid={!!errors.amount}
                  {...form.register("amount")}
                />
                <FieldError errors={[errors.amount]} />
              </Field>
              <Field data-invalid={!!errors.date}>
                <FieldLabel htmlFor="date">Fecha</FieldLabel>
                <Input
                  id="date"
                  type="date"
                  min={FIRST_DATE}
                  max={today()}
                  aria-invalid={!!errors.date}
                  {...form.register("date")}
                />
                <FieldError errors={[errors.date]} />
              </Field>
            </div>
          </FieldGroup>
        </form>
        <div aria-live="polite" className="border-t pt-5">
          <ConverterResult query={query} result={result} />
        </div>
      </CardContent>
    </Card>
  );
}
