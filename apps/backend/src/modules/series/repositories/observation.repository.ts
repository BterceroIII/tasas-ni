import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/commons/prisma/prisma.service';
import { Observation, Prisma } from 'src/generated/prisma/client';

@Injectable()
export class ObservationRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Latest revision of each period, from the oldest to the newest period.
   * Without from and to it returns the whole series.
   */
  async findCurrentByRange(
    seriesId: string,
    from?: Date,
    to?: Date,
  ): Promise<Observation[]> {
    return await this.prisma.observation.findMany({
      where: { seriesId, period: { gte: from, lte: to } },
      orderBy: [{ period: 'asc' }, { revision: 'desc' }],
      distinct: ['period'],
    });
  }

  /** Current value of the newest period that is not after `until`. */
  async findLatest(seriesId: string, until: Date): Promise<Observation | null> {
    return await this.prisma.observation.findFirst({
      where: { seriesId, period: { lte: until } },
      orderBy: [{ period: 'desc' }, { revision: 'desc' }],
    });
  }

  /** Inserts all the rows or none. Returns how many were inserted. */
  async createMany(data: Prisma.ObservationCreateManyInput[]): Promise<number> {
    const { count } = await this.prisma.observation.createMany({ data });
    return count;
  }
}
