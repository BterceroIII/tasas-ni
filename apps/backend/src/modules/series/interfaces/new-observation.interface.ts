import { Prisma } from 'src/generated/prisma/client';

export interface NewObservation {
  period: Date;
  value: Prisma.Decimal;
  page?: number;
  table?: string;
}
