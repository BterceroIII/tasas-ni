import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";

import { Button } from "@/components/ui/button";

export function DocumentLink({ documentId }: { documentId: string }) {
  return (
    <Button asChild variant="link" size="sm" className="h-auto px-0!">
      <Link to="/documentos/$id" params={{ id: documentId }}>
        <FileText aria-hidden="true" />
        Ver documento
      </Link>
    </Button>
  );
}
