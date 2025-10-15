import { RedisOptions, Transport } from "@nestjs/microservices";
import { ConfigService } from "@nestjs/config";

export function createRedisTransport(config: ConfigService): RedisOptions {
  return {
    transport: Transport.REDIS,
    options: {
      host: config.get<string>("REDIS_HOST") || "localhost",
      port: config.get<number>("REDIS_PORT") || 6379,
    },
  };
}
