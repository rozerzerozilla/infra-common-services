import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { collectDefaultMetrics, register } from 'prom-client';
import { Request, Response } from 'express';

@Module({})
export class PrometheusModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    collectDefaultMetrics();
    consumer
      .apply((req: Request, res: Response) => {
        if (req.path === '/metrics') {
          res.setHeader('Content-Type', register.contentType);
          res.end(register.metrics());
        }
      })
      .forRoutes('*');
  }
}

