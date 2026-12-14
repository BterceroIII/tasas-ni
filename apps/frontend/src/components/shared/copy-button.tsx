import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

type CopyButtonProps = {
  /** Text for the clipboard, without thousands separators. */
  value: string;
  label: string;
  /** The main action of the page. */
  isPrimary?: boolean;
};

/** Copies a value ready to paste into a spreadsheet. */
export function CopyButton({ value, label, isPrimary }: CopyButtonProps) {
  // Keeps what was copied: another value brings the first label back.
  const [result, setResult] = useState({ value: "", message: "" });
  const message = result.value === value ? result.message : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setResult({ value, message: "Copiado" });
    } catch {
      setResult({ value, message: "No se pudo copiar" });
    }
  };

  return (
    <Button
      type="button"
      variant={isPrimary ? "default" : "outline"}
      size={isPrimary ? "default" : "sm"}
      onClick={() => void copy()}
    >
      {message === "Copiado" ? (
        <Check aria-hidden="true" />
      ) : (
        <Copy aria-hidden="true" />
      )}
      <span role="status">{message || label}</span>
    </Button>
  );
}
