import { Button } from "@/components/ui/button";
import { formatLongDate, formatWeekdayDate, isWeekend } from "@/lib/dates";
import { currencyName } from "@/lib/money";
import { usePublishedRates } from "@/services/exchange-rates/exchange-rates.service";

type RateMissingProps = {
  code: string;
  date: string;
  onUseDate: (date: string) => void;
};

export function RateMissing({ code, date, onUseDate }: RateMissingProps) {
  const { data = [] } = usePublishedRates(code);
  // Accounting uses the last value before the day, never a later one.
  const previous = data.findLast((rate) => rate.date < date);
  const first = data[0];

  return (
    <div role="status" className="max-w-lg space-y-3">
      <p className="text-lg font-medium text-balance">
        No hay valor de {code} ({currencyName(code).toLowerCase()}) para el{" "}
        {formatWeekdayDate(date)}
      </p>
      <p className="text-sm text-muted-foreground">
        {explain(code, date, first?.date)}
      </p>
      {previous && (
        <Button
          type="button"
          variant="outline"
          className="h-auto min-h-9 whitespace-normal"
          onClick={() => onUseDate(previous.date)}
        >
          Usar el {formatWeekdayDate(previous.date)}
        </Button>
      )}
    </div>
  );
}

function explain(code: string, date: string, firstDate?: string): string {
  if (firstDate && date < firstDate) {
    return `Este sitio tiene valores de ${code} desde el ${formatLongDate(firstDate)}.`;
  }
  if (isWeekend(date) && code !== "USD") {
    return "El BCN no publica las otras monedas los fines de semana.";
  }
  return "Ese día pudo ser feriado, o su documento todavía no está cargado en este sitio.";
}
