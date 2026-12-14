import { useState } from "react";

import { PageHeader } from "@/components/shared/page-header";

import { AdminKeyCard } from "../components/admin-key-card";
import { RunsPanel } from "../components/runs-panel";

export function IngestionPage() {
  // Only in memory: storing it would leave the key on the computer.
  const [adminKey, setAdminKey] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ingestas"
        description="Cada descarga de datos queda registrada con su resultado. Las del SOAP y del PDF corren solas cada día a las 10:00."
      />
      {adminKey ? (
        <RunsPanel adminKey={adminKey} />
      ) : (
        <AdminKeyCard onValidKey={setAdminKey} />
      )}
    </div>
  );
}
