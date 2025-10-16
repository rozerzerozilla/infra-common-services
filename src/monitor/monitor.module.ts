import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AesClientService } from '../aes/aes.client';
import { AesModule } from "../aes/aes.module";
import { MonitorService } from './monitor.service';
import { LokiLoggerService } from './loki.service';

@Module({
  imports: [
    AesModule.registerAesClient('localhost:50051'),
    TypeOrmModule.forFeature([]),
  ],
  providers: [MonitorService, LokiLoggerService, AesClientService],
  exports: [MonitorService, LokiLoggerService, AesClientService],
})
export class MonitorModule {}
