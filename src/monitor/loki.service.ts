// src/logger/logger.service.ts
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createLogger, format, transports } from "winston";
import LokiTransport from "winston-loki";
import { LokiTransportOptions } from "./monitor.dto";

@Injectable()
export class LokiLoggerService {
  private readonly configService = new ConfigService();
  private readonly logger = createLogger({
    level: "info",
    format: format.combine(format.timestamp(), format.json()),
    transports: [
      new LokiTransport({
        host: this.configService.get("LOKI_HOST", "http://loki:3100"),
        labels: { job: "yellow-rock" },
        json: true,
      } as LokiTransportOptions),
      new transports.Console(), // Optional: Log to console as well
    ],
  });

  info(message: string, context?: unknown): void {
    this.logger.info(message, { context });
  }

  error(message: string, trace?: string, context?: unknown): void {
    this.logger.error(message, { trace, context });
  }

  warn(message: string, context?: unknown): void {
    this.logger.warn(message, { context });
  }
}
