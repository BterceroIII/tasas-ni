import { formatLongDate } from "@/lib/dates";
import { currencyName } from "@/lib/money";
import { useRate } from "@/services/exchange-rates/exchange-rates.service";

type ConsultedRateProps = {
  documentId: string;
  code: string;
  date: string;
};

/**
 * The value that the visitor was following. It comes from the API and not from
 * the URL, and shows only if it belongs to this document.
 */
export function ConsultedRate({ documentId, code, date }: ConsultedRateProps) {
  const { data } = useRate(code, date);
  if (data?.documentId !== documentId) return null;

  return (
    <p className="border-b pb-4 text-lg">
      {currencyName(code)}, {formatLongDate(date)}:{" "}
      <strong className="font-semibold tabular-nums">
        {data.sell === null
          ? data.buy
          : `${data.buy} compra y ${data.sell} venta`}
      </strong>{" "}
      ({data.unit})
    </p>
  );
}
