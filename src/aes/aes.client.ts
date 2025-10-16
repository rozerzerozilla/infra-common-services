import { Inject, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';


interface AesService {
  encrypt(data: { data: string }): Observable<{ encrypted: string }>;
  decrypt(data: { encrypted: string }): Observable<{ decrypted: string }>;

 
  tataencrypt(data: { data: string }): Observable<{ encrypted: string }>;
  tatadecrypt(data: { encrypted: string }): Observable<{ decrypted: string }>;
}

export class AesClientService implements OnModuleInit {
  private aesService: AesService;

  constructor(@Inject('AES_PACKAGE') private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.aesService = this.client.getService<AesService>('AesService');
    console.log('AES Client Service initialized');
  }

  // ---------------- Main ----------------
  encrypt(data: string) {
    return this.aesService.encrypt({ data });
  }

  decrypt(encrypted: string) {
    return this.aesService.decrypt({ encrypted });
  }

  // ---------------- Tata ----------------
  tataencrypt(data: string) {
    return this.aesService.tataencrypt({ data });
  }

  tatadecrypt(encrypted: string) {
    return this.aesService.tatadecrypt({ encrypted });
  }

  async encryptJson(data: object) {
    const jsonString = JSON.stringify(data);
    const encrypted = await firstValueFrom(this.encrypt(jsonString));
    return encrypted.encrypted;
  }

  async decryptJson(encrypted: string) {
    const decrypted = await firstValueFrom(this.decrypt(encrypted));
    return JSON.parse(decrypted.decrypted);
  }
}
