/* eslint-disable react-refresh/only-export-components */
import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Link } from "@tanstack/react-router";

import { AppLayout } from "@/components/layout/app-layout";
import { Button } from "@/components/ui/button";

type RouterContext = {
  queryClient: QueryClient;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  component: AppLayout,
  notFoundComponent: NotFound,
});

function NotFound() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Esta página no existe</h1>
      <Button asChild variant="outline">
        <Link to="/">Ir al tipo de cambio por fecha</Link>
      </Button>
    </div>
  );
}
