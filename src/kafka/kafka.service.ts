import { Injectable, OnModuleInit, Inject, Logger } from '@nestjs/common';
import { ClientKafka, KafkaContext } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, timeout, catchError, retry, throwError } from 'rxjs';
import { KAFKA_SERVICE, KAFKA_EVENTS } from "./kafka.constants";

@Injectable()
export class KafkaService implements OnModuleInit {
  private readonly logger = new Logger(KafkaService.name);
  private ready!: Promise<void>;
  private readyResolve!: () => void;
  constructor(
    @Inject(KAFKA_SERVICE) private readonly kafkaClient: ClientKafka,
    @Inject(KAFKA_EVENTS) private readonly kafkaEvents: string[]
  ) {
    this.ready = new Promise<void>((res) => (this.readyResolve = res));
  }

  async onModuleInit() {
    this.logger.log(`🔗 Initializing Kafka client`);
    if (this.kafkaEvents.length > 0) {
      this.logger.log(
        `📡 Subscribing to ${this.kafkaEvents.length} Kafka events`
      );
      for (const pattern of this.kafkaEvents) {
        this.kafkaClient.subscribeToResponseOf(pattern);
      }
    } else {
      this.logger.warn("⚠️ No Kafka events provided to subscribe to.");
    }
    await this.kafkaClient.connect();
    this.logger.log(`✅ Kafka connected`);
    this.readyResolve();
  }

  emit(topic: string, payload: unknown) {
    return this.kafkaClient.emit(topic, { value: JSON.stringify(payload) });
  }

  async send<TRequest, TResponse>(
    topic: string,
    data: TRequest,
    options?: {
      timeoutMs?: number;
      retryCount?: number;
    }
  ): Promise<TResponse> {
    await this.ready;

    const { timeoutMs = 120000, retryCount = 2 } = options || {};
    try {
      const _observable = this.kafkaClient
        .send<TResponse, TRequest>(topic, data)
        .pipe(
          timeout(timeoutMs),
          retry(retryCount),
          catchError((err) => {
            return throwError(
              () => new Error(`Kafka send failed: ${err.message}`)
            );
          })
        );
      return await firstValueFrom(_observable);
    } catch (error) {
      console.log(error);
      throw new Error(`Kafka request failed: ${error}`);
    }
  }

  async kafkaLogger(context: KafkaContext) {
    const originalMessage = context.getMessage();
    const partition = context.getPartition();
    const topic = context.getTopic();
    console.log("🔹 Partition:", partition);
    console.log("🔹 Topic:", topic);
    console.log("🔹 Kafka Message:", originalMessage.headers);

    console.log("🔹 Offset:", originalMessage.offset);
    console.log("🔹 Key:", originalMessage.key?.toString());
    console.log("🔹 Timestamp:", originalMessage.timestamp);
  }
}