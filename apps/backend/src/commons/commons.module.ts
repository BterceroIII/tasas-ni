import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

/** Shared providers. Each module that needs one imports CommonsModule. */
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class CommonsModule {}
