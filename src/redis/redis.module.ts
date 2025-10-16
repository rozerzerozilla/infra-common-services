import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { RedisService } from './redis.service'; 

@Module({})
export class RedisModule {
  static redisClient = 'REDIS_CLIENT';
  static registerRedisClient(): DynamicModule {
    return {
      module: RedisModule,
      imports: [ConfigModule.forRoot({ isGlobal: true })],
      providers: [
        {
          provide: this.redisClient,
          inject: [ConfigService],
          useFactory: (config: ConfigService) => {
            const host = config.get<string>('REDIS_HOST') || 'localhost';
            const port = config.get<number>('REDIS_PORT') || 6379;
            return new Redis({ host, port });
          },
        },
        RedisService,
      ],
      exports: [this.redisClient, RedisService],
    };
  }
}
