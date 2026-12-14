import { FieldDescription } from "@/components/ui/field";
import { formatShortDate } from "@/lib/dates";
import { usePublishedRates } from "@/services/exchange-rates/exchange-rates.service";

/** Says which days have a value, before the user picks one without it. */
export function CurrencyCoverage({ code }: { code: string }) {
  return code === "USD" ? (
    <FieldDescription>Todos los días desde el 1 ene 2012</FieldDescription>
  ) : (
    <LoadedDays code={code} />
  );
}

function LoadedDays({ code }: { code: string }) {
  const { data = [] } = usePublishedRates(code);
  if (data.length === 0) return null;

  return (
    <FieldDescription>
      Hay {data.length} días entre {formatShortDate(data[0].date)} y{" "}
      {formatShortDate(data[data.length - 1].date)}
    </FieldDescription>
  );
}
