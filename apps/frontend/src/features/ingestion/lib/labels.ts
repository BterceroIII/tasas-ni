import {
  Ban,
  CalendarOff,
  CircleCheck,
  CircleX,
  LoaderCircle,
  type LucideIcon,
} from "lucide-react";

import type { IngestionRun, IngestionSource } from "@/schema/ingestion";

export const sourceLabels: Record<IngestionSource, string> = {
  BCN_SOAP: "Tipo oficial (SOAP)",
  BCN_DAILY_PDF: "Otras monedas (PDF diario)",
  LOCAL_PDF_FOLDER: "Otras monedas (carpeta)",
};

export const statusLabels: Record<
  IngestionRun["status"],
  { label: string; icon: LucideIcon; className: string }
> = {
  RUNNING: {
    label: "En curso",
    icon: LoaderCircle,
    className: "[&>svg]:animate-spin motion-reduce:[&>svg]:animate-none",
  },
  SUCCESS: {
    label: "Correcta",
    icon: CircleCheck,
    className: "[&>svg]:text-chart-2",
  },
  NO_PUBLICATION: {
    label: "Sin publicación",
    icon: CalendarOff,
    className: "",
  },
  BLOCKED: {
    label: "Bloqueada por captcha",
    icon: Ban,
    className: "[&>svg]:text-error",
  },
  FAILED: {
    label: "Con errores",
    icon: CircleX,
    className: "[&>svg]:text-error",
  },
};
