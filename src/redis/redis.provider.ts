import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const RedisProvider: Provider = {
  provide: 'REDIS_CLIENT',
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    const redisHost = config.get<string>('REDIS_HOST');
    const redisPort = config.get<number>('REDIS_PORT');
    const redisPassword = config.get<string>('REDIS_PASSWORD');
    return new Redis({
      host: redisHost,
      port: redisPort,
      password: redisPassword,
    });
  },
};
