import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { currencyName, matchesCurrency } from "@/lib/money";
import { useCurrencyCodes } from "@/services/series/series.service";

type CurrencySelectProps = {
  id: string;
  ref: React.Ref<HTMLButtonElement>;
  value: string;
  onChange: (code: string) => void;
};

export function CurrencySelect({
  id,
  ref,
  value,
  onChange,
}: CurrencySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: codes = [value] } = useCurrencyCodes();

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          ref={ref}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={isOpen}
          className="justify-between bg-transparent px-3 font-normal"
        >
          <span className="truncate">
            {value} · {currencyName(value)}
          </span>
          <ChevronsUpDown
            aria-hidden="true"
            className="text-muted-foreground"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) p-0"
      >
        <Command
          defaultValue={value}
          filter={(code, search) => (matchesCurrency(code, search) ? 1 : 0)}
        >
          <CommandInput placeholder="Buscar una moneda" />
          <CommandList className="p-1">
            <CommandEmpty>Ninguna moneda coincide.</CommandEmpty>
            {codes.map((code) => (
              <CommandItem
                key={code}
                value={code}
                onSelect={() => {
                  onChange(code);
                  setIsOpen(false);
                }}
              >
                <span className="w-9 shrink-0 font-medium">{code}</span>
                <span className="truncate">{currencyName(code)}</span>
                {code === value && (
                  <Check aria-hidden="true" className="ml-auto" />
                )}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
