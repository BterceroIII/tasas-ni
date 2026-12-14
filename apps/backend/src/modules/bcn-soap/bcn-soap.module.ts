import { Module } from '@nestjs/common';
import { CommonsModule } from 'src/commons/commons.module';
import { BcnSoapClient } from './bcn-soap.client';

@Module({
  imports: [CommonsModule],
  providers: [BcnSoapClient],
  exports: [BcnSoapClient],
})
export class BcnSoapModule {}
