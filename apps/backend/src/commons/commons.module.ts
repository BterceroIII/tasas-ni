import { Module } from '@nestjs/common';
import { BcnHttpClient } from './http/bcn-http.client';
import { PrismaService } from './prisma/prisma.service';

/** Shared providers. Each module that needs one imports CommonsModule. */
@Module({
  providers: [PrismaService, BcnHttpClient],
  exports: [PrismaService, BcnHttpClient],
})
export class CommonsModule {}
