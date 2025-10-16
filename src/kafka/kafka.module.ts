import { DynamicModule, Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { KafkaService } from "./kafka.service";
import { KAFKA_SERVICE, KAFKA_EVENTS } from "./kafka.constants";

@Module({})
export class KafkaModule {
  static registerKafkaClient(
    groupId: string,
    events?: string[]
  ): DynamicModule {
    return {
      module: KafkaModule,
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        ClientsModule.registerAsync([
          {
            name: KAFKA_SERVICE,
            inject: [ConfigService],
            useFactory: (config: ConfigService) => {
              const clientId = config.get<string>("KAFKA_CLIENTID");
              const brokers = [config.get<string>("KAFKA_SERVER")];
              const isSsl = config.get<string>("KAFKA_SSL");
              const sessionTimeout = config.get<string>(
                "KAFKA_SESSION_TIMEOUT"
              );
              const heartbeatInterval = config.get<string>(
                "KAFKA_HEARTBEAT_INTERVAL"
              );
              const rebalanceTimeout = config.get<string>(
                "KAFKA_REBALANCE_TIMEOUT"
              );
              const fetchMaxBytes = config.get<string>("KAFKA_FETCH_MAX_BYTES");
              const requestTimeout = config.get<string>(
                "KAFKA_REQUEST_TIMEOUT"
              );
              const fetchMaxWaitMs = config.get<string>(
                "KAFKA_FETCH_MAX_WAIT_MS"
              );
              switch (isSsl) {
                case "TRUE":
                  return {
                    transport: Transport.KAFKA,
                    options: {
                      client: {
                        clientId,
                        brokers,
                        maxRequestSize: 104857600,
                        ssl: true,
                        sasl: {
                          mechanism: "plain",
                          username: config.get<string>("sasl.username") || "",
                          password: config.get<string>("sasl.password") || "",
                        },
                      },
                      consumer: {
                        groupId, // <- using the passed param
                        sessionTimeout: sessionTimeout
                          ? Number(sessionTimeout)
                          : 30000, // default is 10000ms
                        heartbeatInterval: heartbeatInterval
                          ? Number(heartbeatInterval)
                          : 3000, // default is 3000ms
                        rebalanceTimeout: rebalanceTimeout
                          ? Number(rebalanceTimeout)
                          : 60000, // optional
                        fetchMaxBytes: fetchMaxBytes
                          ? Number(fetchMaxBytes)
                          : 104857600,
                        requestTimeout: requestTimeout
                          ? Number(requestTimeout)
                          : 60000,
                        fetchMaxWaitMs: fetchMaxWaitMs
                          ? Number(fetchMaxWaitMs)
                          : 1000,
                      },
                    },
                  };
                default:
                  return {
                    transport: Transport.KAFKA,
                    options: {
                      client: {
                        clientId,
                        brokers,
                        maxRequestSize: 104857600,
                      },
                      consumer: {
                        groupId, // <- using the passed param
                        sessionTimeout: sessionTimeout
                          ? Number(sessionTimeout)
                          : 30000, // default is 10000ms
                        heartbeatInterval: heartbeatInterval
                          ? Number(heartbeatInterval)
                          : 3000, // default is 3000ms
                        rebalanceTimeout: rebalanceTimeout
                          ? Number(rebalanceTimeout)
                          : 60000, // optional
                        fetchMaxBytes: fetchMaxBytes
                          ? Number(fetchMaxBytes)
                          : 104857600,
                        requestTimeout: requestTimeout
                          ? Number(requestTimeout)
                          : 60000,
                        fetchMaxWaitMs: fetchMaxWaitMs
                          ? Number(fetchMaxWaitMs)
                          : 1000,
                      },
                    },
                  };
              }
            },
          },
        ]),
      ],
      providers: [
        KafkaService,
        {
          provide: KAFKA_EVENTS,
          useValue: events || [],
        },
      ],
      exports: [KafkaService],
    };
  }
}
