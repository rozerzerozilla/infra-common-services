// src/logger/logger.service.ts
import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createLogger, format, transports, Logger } from "winston";
import LokiTransport from "winston-loki";
import { LokiTransportOptions } from "./monitor.dto";
import { MonitorModuleOptions } from "./monitor.interface";

@Injectable()
export class LokiLoggerService {
  private readonly logger:Logger;
  constructor(
    private readonly configService: ConfigService,
    @Inject('MONITOR_OPTIONS') private readonly options: MonitorModuleOptions
  ) {
    const lokiUrl =
      this.configService.get<string>("LOKI_URL") || this.options.lokiUrl;

    this.logger = createLogger({
      transports: [
        new LokiTransport({
          host: lokiUrl || "http://localhost:3100" || "http://loki:3100",
          labels: { service: this.options.serviceName || "unknown-service" },
          json: true,
        } as LokiTransportOptions),
        new transports.Console({
          format: format.combine(
            format.colorize(),
            format.timestamp(),
            format.printf(
              ({ level, message, timestamp }) =>
                `[${timestamp}] ${level}: ${message}`
            )
          ),
        }),
      ],
    });
  }

  info(microservice: string, message: string, context?: unknown): void {
    this.logger.info(message, { context, microservice });
  }

  error(
    microservice: string,
    message: string,
    context?: unknown,
    trace?: string
  ): void {
    this.logger.error(message, { trace, context, microservice });
  }

  warn(microservice: string, message: string, context?: unknown): void {
    this.logger.warn(message, { context, microservice });
  }
}
