import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/commons/prisma/prisma.service';
import {
  IngestionRun,
  IngestionSource,
  IngestionStatus,
  Prisma,
} from 'src/generated/prisma/client';

@Injectable()
export class IngestionRunRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPage(
    filters: { source?: IngestionSource; status?: IngestionStatus },
    page: number,
    limit: number,
  ): Promise<IngestionRun[]> {
    return await this.prisma.ingestionRun.findMany({
      where: filters,
      orderBy: [{ startedAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async create(source: IngestionSource): Promise<IngestionRun> {
    return await this.prisma.ingestionRun.create({ data: { source } });
  }

  async finish(
    id: string,
    data: Pick<
      Prisma.IngestionRunUpdateInput,
      'status' | 'newRecords' | 'error'
    >,
  ): Promise<IngestionRun> {
    return await this.prisma.ingestionRun.update({
      where: { id },
      data: { ...data, finishedAt: new Date() },
    });
  }

  /** Closes the runs that a stopped process left open. */
  async failInterrupted(): Promise<number> {
    const { count } = await this.prisma.ingestionRun.updateMany({
      where: { status: 'RUNNING' },
      data: {
        status: 'FAILED',
        error: 'The app stopped before the run finished',
        finishedAt: new Date(),
      },
    });
    return count;
  }
}
