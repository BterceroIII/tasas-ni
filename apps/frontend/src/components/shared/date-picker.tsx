import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { es } from "react-day-picker/locale/es";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FIRST_DATE, parseDateText, toDateText, today } from "@/lib/dates";

type DatePickerProps = Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "type"
> & {
  label: string;
  /** YYYY-MM-DD, or "" while there is no valid date. */
  value: string;
  onChange: (date: string) => void;
};

/** A day with published data: typed as 15/03/2019 or picked in the calendar. */
export function DatePicker({
  label,
  value,
  onChange,
  onBlur,
  ...props
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  // What the user types, until it is a date. Then the field shows the value.
  const [draft, setDraft] = useState<string>();
  const selected = value ? new Date(value) : undefined;
  const last = new Date(today());

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverAnchor asChild>
        <div className="relative">
          <Input
            {...props}
            autoComplete="off"
            placeholder="dd/mm/aaaa"
            className="pr-9 tabular-nums"
            value={draft ?? toDateText(value)}
            onChange={(event) => {
              setDraft(event.target.value);
              onChange(parseDateText(event.target.value));
            }}
            onBlur={(event) => {
              if (value) setDraft(undefined);
              onBlur?.(event);
            }}
          />
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute top-0.5 right-0.5 text-muted-foreground"
              aria-label={`${label}: abrir calendario`}
            >
              <CalendarIcon aria-hidden="true" />
            </Button>
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          autoFocus
          required
          mode="single"
          // The dates have no time zone, so the calendar does not use one.
          timeZone="UTC"
          locale={es}
          captionLayout="dropdown"
          startMonth={new Date(FIRST_DATE)}
          endMonth={last}
          disabled={{ before: new Date(FIRST_DATE), after: last }}
          today={last}
          selected={selected}
          defaultMonth={selected ?? last}
          onSelect={(date) => {
            setDraft(undefined);
            onChange(date.toISOString().slice(0, 10));
            setIsOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
