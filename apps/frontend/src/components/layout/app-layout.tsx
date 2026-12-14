import { Link, Outlet } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toggleTheme } from "@/lib/theme";
import { API_BASE_URL } from "@/services/api";

const links = [
  { to: "/", label: "Por fecha" },
  { to: "/monedas", label: "Monedas" },
  { to: "/series", label: "Series y CSV" },
] as const;

export function AppLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-4 py-3 sm:px-6">
          <Link to="/" className="text-lg font-semibold">
            Tasas NI
          </Link>
          <nav
            aria-label="Principal"
            className="order-last -mx-2 flex sm:mx-0 w-full overflow-x-auto sm:order-none sm:w-auto"
          >
            {links.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/", includeSearch: false }}
                className="rounded-md px-2 py-2 -outline-offset-2 text-sm font-medium whitespace-nowrap sm:px-3 text-muted-foreground hover:text-foreground"
                activeProps={{
                  className: "bg-highlight text-highlight-foreground!",
                }}
              >
                {label}
              </Link>
            ))}
          </nav>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="ml-auto"
            aria-label="Cambiar entre tema claro y oscuro"
            onClick={toggleTheme}
          >
            <Moon aria-hidden="true" className="dark:hidden" />
            <Sun aria-hidden="true" className="hidden dark:block" />
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t bg-card">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 px-4 py-5 text-sm text-muted-foreground sm:px-6">
          <p className="max-w-[70ch]">
            Sitio independiente y no oficial, sin afiliación al Banco Central de
            Nicaragua (BCN), que es la fuente de los datos. Los valores son
            informativos.
          </p>
          <a
            href={`${API_BASE_URL}/docs`}
            className="font-medium text-link underline underline-offset-4"
          >
            Documentación de la API
          </a>
        </div>
      </footer>
    </div>
  );
}
