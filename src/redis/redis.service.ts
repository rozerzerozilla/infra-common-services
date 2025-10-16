import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private readonly redisStoreKeys = {
    base64: 'base64',
  };
  constructor(@Inject('REDIS_CLIENT') private redisClient: Redis) {}

  private getKey(jti: string): string {
    return `jwt:blacklist:${jti}`;
  }

  async handle(jti: string, ttlSec?: number): Promise<boolean> {
    const key = this.getKey(jti);

    if (ttlSec && ttlSec > 0) {
      await this.redisClient.set(key, '1', 'EX', ttlSec);
    }

    const exists = await this.redisClient.exists(key);
    return exists === 1;
  }

  async storeBase64(key: string, value: string) {
    await this.redisClient.set(
      key || this.redisStoreKeys.base64,
      value,
      'EX',
      15 * 24 * 3600,
    );
  }

  async getBase64(key: string) {
    return await this.redisClient.get(key || this.redisStoreKeys.base64);
  }

  async setPermanent(key: string, value: string) {
    await this.redisClient.set(key, value);
    return value;
  }

  async del(key: string) {
    await this.redisClient.del(key);
  }

  async set(key: string, value: string, ttl?: number) {
    if (ttl) {
      await this.redisClient.set(key, value, 'EX', ttl);
      return value;
    } else {
      await this.redisClient.set(key, value, 'EX', 24 * 3600);
      return value;
    }
  }

  async storeObject(key: string, value: any, ttl?: number) {
    if (ttl) {
      await this.redisClient.set(key, value, 'EX', ttl);
      return value;
    } else {
      await this.redisClient.set(key, value, 'EX', 24 * 3600);
      return value;
    }
  }

  async get(key: string) {
    const result = await this.redisClient.get(key);
    // console.log(result);
    if (result) {
      return result;
    } else {
      return null;
    }
  }

  async publish(channel: string, message: string) {
    await this.redisClient.publish(channel, message);
  }

  async subscribe(channel: string, callback: (msg: string) => void) {
    const sub = new Redis({
      host: this.redisClient.options.host,
      port: this.redisClient.options.port,
    });
    sub.subscribe(channel);
    sub.on('message', (_, message) => callback(message));
  }
}
