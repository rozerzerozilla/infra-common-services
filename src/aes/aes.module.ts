import { DynamicModule, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { join } from "path";
import { AesService } from "./aes.service";
import { AesClientService } from "./aes.client";
import { AESPKCS7EncryptService } from "./aes-pkcs7-encrypt.service";

@Module({})
export class AesModule {
  static registerAesClient(url: string): DynamicModule {
    return {
      module: AesModule,
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: ".env",
        }),
        ClientsModule.registerAsync([
          {
            name: "AES_PACKAGE",
            useFactory: () => {
              return {
                transport: Transport.GRPC,
                options: {
                  package: "aes",
                  protoPath: join(process.cwd(), "/aes/protos/aes.proto"),
                  url: url || "localhost:50051",
                  maxReceiveMessageLength: 32 * 1024 * 1024,
                  maxSendMessageLength: 32 * 1024 * 1024,
                  channelOptions: {
                    "grpc.max_receive_message_length": 32 * 1024 * 1024,
                    "grpc.max_send_message_length": 32 * 1024 * 1024,
                  },
                },
              };
            },
          },
        ]),
      ],
      providers: [AesService, AesClientService, AESPKCS7EncryptService],
      exports: [
        AesService,
        AesClientService,
        ClientsModule,
        AESPKCS7EncryptService,
      ],
    };
  }
}
