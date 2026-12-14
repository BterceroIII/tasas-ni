import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/commons/prisma/prisma.service';
import { Prisma, Series, SeriesCategory } from 'src/generated/prisma/client';

@Injectable()
export class SeriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(category?: SeriesCategory): Promise<Series[]> {
    return await this.prisma.series.findMany({
      where: { category },
      orderBy: { code: 'asc' },
    });
  }

  async findByCode(code: string): Promise<Series | null> {
    return await this.prisma.series.findUnique({ where: { code } });
  }

  /** Returns the series with that code. An existing series is not changed. */
  async findOrCreate(data: Prisma.SeriesCreateInput): Promise<Series> {
    return await this.prisma.series.upsert({
      where: { code: data.code },
      create: data,
      update: {},
    });
  }
}
