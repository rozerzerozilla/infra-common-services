import { Inject, Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { AesClientService } from '../aes/aes.client';
import { MonitorLog, MonitorModuleOptions } from './monitor.interface';
@Injectable()
export class MonitorService {
  constructor(
    private readonly aesClientService: AesClientService,
    @Inject('MONITOR_OPTIONS') private readonly options: MonitorModuleOptions
  ) {}
  async log(data: MonitorLog) {
    // Example: send to Loki or Kafka
    if (this.options.lokiUrl) {
      await this.sendToLoki(data);
    }

    // Optionally emit event for external persistence
    if (this.options.onLog) {
      await this.options.onLog(data);
    }
  }

  private async sendToLoki(data: MonitorLog) {
    await fetch(this.options.lokiUrl, {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    });
  }
  async logsIntoOutbox(
    schemaname: string,
    payload: any | string,
    event_type: string,
    method?: string,
    published: boolean = false,
    isEncrypted: boolean = false,
    reqres: "REQUEST" | "RESPONSE" = "REQUEST"
  ) {
    try {
      let modifiedPayload;
      if (isEncrypted) {
        const decryptedPayload = await firstValueFrom(
          this.aesClientService.decrypt(payload.encrypted)
        );
        modifiedPayload = {
          ...JSON.parse(decryptedPayload.decrypted),
          type: reqres,
        };
      } else {
        modifiedPayload = { ...payload, type: reqres };
      }
      // await this.entityManager.query(
      //   `INSERT INTO ${schemaname}.outbox (method, event_type, payload, published, "createdAt")
      //     VALUES ($1, $2, $3, $4, NOW())`,
      //   [method, event_type, modifiedPayload, published],
      // );
      return {data:{schemaname, payload, event_type, method, published, reqres}, success: true}
    } catch (error) {
      console.log(error)
      return {
        data: { schemaname, payload, event_type, method, published, reqres },
        success: true,
      };
    }
  }
}
