import { getRouteApi } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { QueryError } from "@/components/shared/query-error";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/dates";
import type { SourceDocument } from "@/schema/documents";
import { useDocument } from "@/services/documents/documents.service";

const route = getRouteApi("/documentos/$id");

const sourceNames: Record<SourceDocument["source"], string> = {
  BCN_SOAP: "Servicio web del BCN (respuesta de un mes)",
  BCN_DAILY_PDF: "PDF diario del BCN",
};

const sizeFormat = new Intl.NumberFormat("es-NI", {
  style: "unit",
  unit: "kilobyte",
  maximumFractionDigits: 1,
});

export function DocumentPage() {
  const { id } = route.useParams();
  const { data, error, isPending, isError, refetch } = useDocument(id);

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Documento de origen"
        description="Es el archivo del BCN del que salió el valor. Se guarda tal como se descargó."
      />
      <Card>
        <CardContent>
          {isPending && <Skeleton className="h-72 w-full" />}
          {isError && (
            <QueryError error={error} onRetry={() => void refetch()} />
          )}
          {data && <DocumentDetails document={data} />}
        </CardContent>
      </Card>
    </div>
  );
}

function DocumentDetails({ document }: { document: SourceDocument }) {
  // Only a web address is a link: imported files have "file:name.pdf".
  const isWebAddress = document.url.startsWith("https://");

  return (
    <dl className="divide-y">
      <Detail term="Fuente">{sourceNames[document.source]}</Detail>
      <Detail term="Clave">{document.logicalKey}</Detail>
      <Detail term="Versión">
        {document.version === 1
          ? "1, el BCN no lo ha cambiado desde la descarga"
          : `${document.version}, el contenido cambió después de la primera descarga`}
      </Detail>
      <Detail term="Dirección">
        {isWebAddress ? (
          <a
            href={document.url}
            target="_blank"
            rel="noreferrer"
            className="text-link underline underline-offset-4"
          >
            {document.url}
          </a>
        ) : (
          `${document.url.replace(/^file:/, "")}, importado desde una carpeta`
        )}
      </Detail>
      <Detail term="Descargado">{formatDateTime(document.downloadedAt)}</Detail>
      <Detail term="Tamaño">
        {sizeFormat.format(document.sizeBytes / 1000)}
      </Detail>
      <Detail term="SHA-256">
        <code className="font-mono text-sm">{document.sha256}</code>
        <p className="mt-1 text-sm text-muted-foreground">
          Si el hash de tu copia es igual a este, el archivo es el mismo.
        </p>
      </Detail>
    </dl>
  );
}

function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[9rem_1fr]">
      <dt className="text-sm text-muted-foreground">{term}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}
