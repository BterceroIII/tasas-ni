import { PrismaService } from 'src/commons/prisma/prisma.service';
import { Document, Prisma } from 'src/generated/prisma/client';
import { Injectable } from '@nestjs/common';

@Injectable()
export class DocumentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Document | null> {
    return await this.prisma.document.findUnique({
      where: { id },
    });
  }

  async findLatestByKey(logicalKey: string): Promise<Document | null> {
    return await this.prisma.document.findFirst({
      where: { logicalKey },
      orderBy: { version: 'desc' },
    });
  }

  async create(data: Prisma.DocumentCreateInput): Promise<Document> {
    return await this.prisma.document.create({
      data,
    });
  }
}
