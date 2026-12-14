import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/monedas/")({
  beforeLoad: () => {
    throw redirect({ to: "/monedas/$code", params: { code: "EUR" } });
  },
});
