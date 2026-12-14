import { Controller, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useStartIngestionForm } from "../hooks/use-start-ingestion-form";
import { sourceLabels } from "../lib/labels";

export function StartIngestionForm({ adminKey }: { adminKey: string }) {
  const { form, onSubmit } = useStartIngestionForm(adminKey);
  const source = useWatch({ control: form.control, name: "source" });
  const { errors, isSubmitting } = form.formState;

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <Controller
          control={form.control}
          name="source"
          render={({ field }) => (
            <Field className="w-auto">
              <FieldLabel htmlFor="source">Fuente</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="source" className="w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(sourceLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        />
        {source === "BCN_DAILY_PDF" &&
          (["from", "to"] as const).map((side) => (
            <Field key={side} className="w-auto" data-invalid={!!errors[side]}>
              <FieldLabel htmlFor={side}>
                {side === "from" ? "Desde" : "Hasta"}
              </FieldLabel>
              <Input
                id={side}
                type="date"
                min="2026-01-01"
                aria-invalid={!!errors[side]}
                aria-describedby="ingestion-error"
                {...form.register(side)}
              />
            </Field>
          ))}
        <Button type="submit" disabled={isSubmitting}>
          Iniciar ingesta
        </Button>
      </div>
      {source === "BCN_DAILY_PDF" && (
        <p className="text-sm text-muted-foreground">
          Sin fechas descarga el PDF de hoy. Un rango admite hasta 31 días y
          espera 15 segundos entre documentos.
        </p>
      )}
      <FieldError id="ingestion-error" errors={[errors.to, errors.root]} />
    </form>
  );
}
