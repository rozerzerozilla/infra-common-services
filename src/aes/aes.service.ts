/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { firstValueFrom } from 'rxjs';
import { AesClientService } from './aes.client';
import { AESPKCS7EncryptService } from './aes-pkcs7-encrypt.service';

@Injectable()
export class AesService {
  private readonly algorithm = 'aes-256-cbc';
  private readonly mfuAlgorithm = 'aes-128-cbc';
  private readonly ivLength = 16;

  private readonly keyMain: Buffer;
  private readonly keyTata: Buffer;

  readonly mfuLoginId: string = 'YRFUAT';
  readonly mfuLoginPwd: string = 'Txn@00!47';
  readonly mfuPublickey: string = 'QF51ADE0GVISG2OX';
  readonly mfuIvkey: string = 'PXA3OXXSAR6NLN1G';
  private symmtericKey: string = 'F7JRKNUGOP8PL7MJ';

  constructor(
    private readonly configService: ConfigService,
    private readonly aesClient: AesClientService,
    private readonly aespkcs7EncryptService: AESPKCS7EncryptService,
  ) {
    const mainSecret =
      this.configService.get<string>('AES_SECRET_KEY') ||
      "this_is_yellow_rocks_very_secure_secret_key_for_aes_encryption";

    const tataSecret =
      this.configService.get<string>('AES_SECRET_KEY_TATA') ||
      'this_is_the_tata_very_secure_secret_key_for_aes_encryption';

    this.keyMain = crypto.createHash('sha256').update(mainSecret).digest();
    this.keyTata = crypto.createHash('sha256').update(tataSecret).digest();
  }

  // ---------------- Main (existing names) ----------------

  encrypt(text: string): string {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, this.keyMain, iv);
    const enc = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
    return `${iv.toString('hex')}:${enc.toString('hex')}`;
  }

  decrypt(encryptedText: string): string {
    const [ivHex, cipherHex] = encryptedText.split(':');
    if (!ivHex || !cipherHex) throw new Error('Invalid payload format.');
    const iv = Buffer.from(ivHex, 'hex');
    const cipherBuf = Buffer.from(cipherHex, 'hex');
    const decipher = crypto.createDecipheriv(this.algorithm, this.keyMain, iv);
    const dec = Buffer.concat([decipher.update(cipherBuf), decipher.final()]);
    return dec.toString('utf8');
  }

  // ---------------- Tata (existing names) ----------------
  tataencrypt(text: string): string {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, this.keyTata, iv);
    const enc = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
    return `${iv.toString('hex')}:${enc.toString('hex')}`;
  }

  tatadecrypt(encryptedText: string): string {
    const [ivHex, cipherHex] = encryptedText.split(':');
    if (!ivHex || !cipherHex) throw new Error('Invalid payload format.');
    const iv = Buffer.from(ivHex, 'hex');
    const cipherBuf = Buffer.from(cipherHex, 'hex');
    const decipher = crypto.createDecipheriv(this.algorithm, this.keyTata, iv);
    const dec = Buffer.concat([decipher.update(cipherBuf), decipher.final()]);
    return dec.toString('utf8');
  }

  mfuClientId(): string {
    return this.aespkcs7EncryptService.encrypt(
      this.mfuLoginId,
      this.mfuPublickey,
      this.mfuIvkey,
    );
  }

  mfuClientPwd(): string {
    return this.aespkcs7EncryptService.encrypt(
      this.mfuLoginPwd,
      this.mfuPublickey,
      this.mfuIvkey,
    );
  }

  mfuRequestBodyEncrypted(stringifyData: string) {
    const encryptStr = this.aespkcs7EncryptService.encrypt(
      stringifyData,
      this.mfuPublickey,
      this.mfuIvkey,
    );
    return { reqBody: encryptStr };
  }

  mfuResponseBodyDecrypted(string: string) {
    return this.aespkcs7EncryptService.decrypt(
      string,
      this.mfuPublickey,
      this.mfuIvkey,
    );
  }

  ePayeezEncrypted(string: string) {
    return this.aespkcs7EncryptService.ecbEncrypt(string, this.symmtericKey);
  }

  ePayeezDecrypted(string: string) {
    return this.aespkcs7EncryptService.ecbDecrypt(string, this.symmtericKey);
  }

  async encryptedResponse(payload: {
    status: boolean;
    StatusCode: number;
    message: string;
    data?: any;
    total?: number;
    pageNo?: number;
    pageCount?: number;
    error?: any;
  }): Promise<{ StatusCode: number; encrypted: string }> {
    const encryptedSuccess = await firstValueFrom(
      this.aesClient.encrypt(JSON.stringify(payload)),
    );
    return {
      StatusCode: payload.StatusCode,
      encrypted: encryptedSuccess.encrypted,
    };
  }
}
