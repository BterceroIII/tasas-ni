import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FIRST_DATE, daysAgo, today } from "@/lib/dates";
import { rangeSearchSchema, type DateRange } from "@/schema/exchange-rates";

const presets = [
  { label: "30 días", days: 30 },
  { label: "90 días", days: 90 },
  { label: "1 año", days: 365 },
  { label: "5 años", days: 1825 },
];

type RangeFilterProps = {
  range: DateRange;
  onChange: (range: DateRange) => void;
};

export function RangeFilter({ range, onChange }: RangeFilterProps) {
  // An unfinished date is not a range yet: it waits until both are valid.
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
        <Field key={side} className="w-auto gap-1.5">
          <FieldLabel htmlFor={side}>
            {side === "from" ? "Desde" : "Hasta"}
          </FieldLabel>
          <Input
            key={range[side]}
            id={side}
            type="date"
            min={FIRST_DATE}
            max={today()}
            defaultValue={range[side]}
            onBlur={(event) => change({ ...range, [side]: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
        </Field>
      ))}
    </div>
  );
}
