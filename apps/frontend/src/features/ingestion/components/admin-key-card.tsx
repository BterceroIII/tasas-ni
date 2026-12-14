import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { useAdminKeyForm } from "../hooks/use-admin-key-form";

type AdminKeyCardProps = {
  onValidKey: (adminKey: string) => void;
};

export function AdminKeyCard({ onValidKey }: AdminKeyCardProps) {
  const { form, onSubmit } = useAdminKeyForm(onValidKey);
  const { errors, isSubmitting } = form.formState;

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>
          <h2>Clave de administración</h2>
        </CardTitle>
        <CardDescription>
          Es el valor de ADMIN_API_KEY en apps/backend/.env. No se guarda: al
          recargar la página hay que escribirla otra vez.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={(event) => void onSubmit(event)} className="space-y-4">
          <Field data-invalid={!!errors.adminKey}>
            <FieldLabel htmlFor="adminKey">Clave</FieldLabel>
            <Input
              id="adminKey"
              type="password"
              autoComplete="off"
              aria-invalid={!!errors.adminKey}
              aria-describedby="adminKey-error"
              {...form.register("adminKey")}
            />
            <FieldError id="adminKey-error" errors={[errors.adminKey]} />
          </Field>
          <Button type="submit" disabled={isSubmitting}>
            Ver ingestas
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
