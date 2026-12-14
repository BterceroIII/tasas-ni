import { DatePicker } from "@/components/shared/date-picker";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { FIRST_DATE, daysAgo, today } from "@/lib/dates";
import { rangeSearchSchema, type DateRange } from "@/schema/exchange-rates";

const presets = [
  { label: "30 días", days: 30 },
  { label: "90 días", days: 90 },
  { label: "1 año", days: 365 },
  { label: "5 años", days: 1825 },
];

const sides = { from: "Desde", to: "Hasta" };

type RangeFilterProps = {
  range: DateRange;
  onChange: (range: DateRange) => void;
};

export function RangeFilter({ range, onChange }: RangeFilterProps) {
  // An unfinished or future date is not a range yet: the last one stays.
  const change = (next: DateRange) => {
    const isValid = Object.values(next).every(
      (date) => date >= FIRST_DATE && date <= today(),
    );
    if (isValid) onChange(rangeSearchSchema.parse(next));
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div role="group" aria-label="Periodo" className="flex gap-1">
        {presets.map(({ label, days }) => {
          const isActive = range.from === daysAgo(days) && range.to === today();
          return (
            <Button
              key={days}
              type="button"
              variant={isActive ? "default" : "outline"}
              aria-pressed={isActive}
              onClick={() => onChange({ from: daysAgo(days), to: today() })}
            >
              {label}
            </Button>
          );
        })}
      </div>
      {(["from", "to"] as const).map((side) => (
        <Field key={side} className="w-36 gap-1.5">
          <FieldLabel htmlFor={side}>{sides[side]}</FieldLabel>
          <DatePicker
            id={side}
            label={sides[side]}
            value={range[side]}
            onChange={(date) => change({ ...range, [side]: date })}
          />
        </Field>
      ))}
    </div>
  );
}
