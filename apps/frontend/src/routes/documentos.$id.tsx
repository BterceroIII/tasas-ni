import { createFileRoute, notFound } from "@tanstack/react-router";

import { DocumentPage } from "@/features/documents/pages/document-page";
import { documentSchema } from "@/schema/documents";
import { documentSearchSchema } from "@/schema/exchange-rates";

export const Route = createFileRoute("/documentos/$id")({
  validateSearch: documentSearchSchema,
  beforeLoad: ({ params }) => {
    if (!documentSchema.shape.id.safeParse(params.id).success) throw notFound();
  },
  component: DocumentPage,
});
