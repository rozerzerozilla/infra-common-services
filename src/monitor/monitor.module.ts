import { DynamicModule, Module } from '@nestjs/common';
import { AesClientService } from '../aes/aes.client';
import { AesModule } from "../aes/aes.module";
import { MonitorService } from './monitor.service';
import { LokiLoggerService } from './loki.service';
import { RequestResponseInterceptor } from './autologger.service';
import { MonitorModuleOptions } from './monitor.interface';

@Module({
  imports: [AesModule.registerAesClient("localhost:50051")],
  providers: [MonitorService, LokiLoggerService, AesClientService],
  exports: [MonitorService, LokiLoggerService, AesClientService],
})
export class MonitorModule {
  static register(options?: MonitorModuleOptions): DynamicModule {
    return {
      module: MonitorModule,
      providers: [
        {
          provide: 'MONITOR_OPTIONS',
          useValue: options,
        },
        MonitorService,
        RequestResponseInterceptor,
      ],
      exports: [MonitorService],
    };
  }
}
