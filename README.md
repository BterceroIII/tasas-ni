# Tasas NI

API REST de solo lectura con tipos de cambio publicados por el Banco Central de
Nicaragua (BCN).

> Proyecto independiente y no oficial. No está afiliado al BCN, que es la fuente
> de los datos. Los valores son informativos.

Estado: base del backend lista. Los módulos se construyen según
[PLAN.md](PLAN.md). El contexto está en [NEGOCIO.md](NEGOCIO.md).

## Requisitos

Node.js 22 o superior, pnpm y Docker con Compose.

## Desarrollo

```bash
cp apps/backend/.env.example apps/backend/.env
pnpm install
pnpm db:up
pnpm dev
```

- API: http://localhost:4000
- Documentación: http://localhost:4000/api/v1/docs

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm test:changed` | Tests unitarios de lo que cambió |
| `pnpm test` | Todos los tests unitarios |
| `pnpm test:e2e` | Tests de la API completa con PostgreSQL |
| `pnpm --filter backend lint` | Revisa y corrige el estilo |
| `pnpm --filter backend prisma:migrate --name <nombre>` | Crea una migración |
