import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { AesClientService } from '../aes/aes.client';
@Injectable()
export class MonitorService {
  constructor(
    @InjectEntityManager() private readonly entityManager: EntityManager,
    private readonly aesClientService: AesClientService,
  ) {}
  async logsIntoOutbox(
    schemaname: string,
    payload: any | string,
    event_type: string,
    method?: string,
    published: boolean = false,
    isEncrypted: boolean = false,
    reqres: 'REQUEST' | 'RESPONSE' = 'REQUEST',
  ) {
    try {
      let modifiedPayload;
      if (isEncrypted) {
        const decryptedPayload = await firstValueFrom(this.aesClientService.decrypt(payload.encrypted));
        modifiedPayload = {
          ...JSON.parse(decryptedPayload.decrypted),
          type:reqres,
        };
      } else {
        modifiedPayload = { ...payload, type: reqres };
      }
      await this.entityManager.query(
        `INSERT INTO ${schemaname}.outbox (method, event_type, payload, published, "createdAt")
          VALUES ($1, $2, $3, $4, NOW())`,
        [method, event_type, modifiedPayload, published],
      );
    } catch (error) {
      console.error('Error saving to outbox:', error);
    }
  }
}
