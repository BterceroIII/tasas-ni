import { createFileRoute, notFound } from "@tanstack/react-router";

import { DocumentPage } from "@/features/documents/pages/document-page";
import { documentSchema } from "@/schema/documents";

export const Route = createFileRoute("/documentos/$id")({
  beforeLoad: ({ params }) => {
    if (!documentSchema.shape.id.safeParse(params.id).success) throw notFound();
  },
  component: DocumentPage,
});
