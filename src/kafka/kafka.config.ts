import { KafkaOptions, Transport } from "@nestjs/microservices";
import { ConfigService } from "@nestjs/config";

export function createKafkaTransport(
  config: ConfigService,
  groupId: string,
  kafkaServer: string
): KafkaOptions {
  return {
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: `${config.get<string>("KAFKA_CLIENTID")}`,
        brokers: [config.get<string>("KAFKA_SERVER") ?? kafkaServer],
      },
      consumer: {
        groupId: config.get<string>("KAFKA_GROUP") ?? groupId,
        sessionTimeout: config.get<number>("SESSION_TIMEOUT") || 30000,
        heartbeatInterval: config.get<number>("HEARTBEAT_INTERVAL") || 3000,
        rebalanceTimeout: config.get<number>("REBALANCE_TIMEOUT") || 30000,
      },
    },
  };
}
