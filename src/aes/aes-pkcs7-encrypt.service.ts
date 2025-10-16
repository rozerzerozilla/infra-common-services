import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import * as CryptoJS from 'crypto-js';

@Injectable()
export class AESPKCS7EncryptService {
  private readonly logger = new Logger(AESPKCS7EncryptService.name);

  private static readonly PADDING_TYPE = 'aes-256-cbc'; // AES/CBC/PKCS7Padding
  private static readonly ENCODE_TYPE = 'utf8';

  /**
   * Encrypt text using AES ECB with PKCS7 padding
   */

  ecbEncrypt(plainText: string, secretKey: string): string {
    try {
      // Encrypt the data using AES-128
      const encrypted = CryptoJS.AES.encrypt(
        plainText,
        CryptoJS.enc.Utf8.parse(secretKey),
        {
          mode: CryptoJS.mode.ECB,
          padding: CryptoJS.pad.Pkcs7,
        },
      );
      // Return the encrypted data in Base64 format
      return encrypted.toString();
    } catch (e) {
      this.logger.error('Exception occurred while encrypting text');
      throw new Error('General Exception while encrypting text.');
    }
  }

  /**
   * Encrypt text using AES CBC with PKCS7 padding
   */
  encrypt(plainText: string, secretKey: string, ivKey: string): string {
    try {
      if (!this.isKeyLengthValid(secretKey)) {
        throw new Error("Secret key's length must be 128, 192 or 256 bits");
      }

      const keyBuffer = Buffer.from(
        secretKey,
        AESPKCS7EncryptService.ENCODE_TYPE,
      );
      const ivBuffer = Buffer.from(ivKey, AESPKCS7EncryptService.ENCODE_TYPE);

      this.logger.debug(`Secret Key Length [${keyBuffer.length}]`);
      this.logger.debug(`IV Length [${ivBuffer.length}]`);

      const cipher = crypto.createCipheriv(
        this.getAlgo(keyBuffer.length),
        keyBuffer,
        ivBuffer,
      );

      let encrypted = cipher.update(
        plainText,
        AESPKCS7EncryptService.ENCODE_TYPE,
        'base64url',
      );
      encrypted += cipher.final('base64url');

      return encrypted;
    } catch (e) {
      this.logger.error('Exception occurred while encrypting text');
      throw new Error('General Exception while encrypting text.');
    }
  }

  /**
   * Decrypt tet using AES ECB with PKCS7 padding
   */
  ecbDecrypt(encryptedText: string, secretKey: string): string {
    try {
      if (!this.isKeyLengthValid(secretKey)) {
        throw new Error("Secret key's length must be 128, 192 or 256 bits");
      }

      const keyBuffer = Buffer.from(
        secretKey,
        AESPKCS7EncryptService.ENCODE_TYPE,
      );

      this.logger.debug(`Secret Key Length [${keyBuffer.length}]`);

      const decipher = crypto.createDecipheriv(
        this.getAlgo(keyBuffer.length, true), // use ECB
        keyBuffer,
        null, // ECB mode -> no IV
      );

      // Ensure PKCS7 padding is handled
      decipher.setAutoPadding(true);

      let decrypted = decipher.update(
        encryptedText,
        'base64url',
        AESPKCS7EncryptService.ENCODE_TYPE,
      );
      decrypted += decipher.final(AESPKCS7EncryptService.ENCODE_TYPE);

      return decrypted;
    } catch (e) {
      this.logger.error('Exception occurred while decrypting text', );
      throw new Error('General Exception while decrypting text.');
    }
  }

  /**
   * Decrypt text using AES CBC with PKCS7 padding
   */
  decrypt(cipherText: string, secretKey: string, ivKey: string): string {
    try {
      if (!this.isKeyLengthValid(secretKey)) {
        throw new Error("Secret key's length must be 128, 192 or 256 bits");
      }

      const keyBuffer = Buffer.from(
        secretKey,
        AESPKCS7EncryptService.ENCODE_TYPE,
      );
      const ivBuffer = Buffer.from(ivKey, AESPKCS7EncryptService.ENCODE_TYPE);
      const encrypted = Buffer.from(cipherText, 'base64url');
      const decipher = crypto.createDecipheriv(
        this.getAlgo(keyBuffer.length),
        keyBuffer,
        ivBuffer,
      );

      let decrypted = decipher.update(
        encrypted,
        undefined,
        AESPKCS7EncryptService.ENCODE_TYPE,
      );
      decrypted += decipher.final(AESPKCS7EncryptService.ENCODE_TYPE);
      return decrypted;
    } catch (e) {
      this.logger.error('Exception occurred while decrypting text');
      throw new Error('General Exception while decrypting text.');
    }
  }

  /**
   * Validate AES key length (16, 24, 32 bytes)
   */
  private isKeyLengthValid(secretKey: string): boolean {
    return (
      secretKey.length === 16 ||
      secretKey.length === 24 ||
      secretKey.length === 32
    );
  }

  /**
   * Pick AES algorithm dynamically
   */
  private getAlgo(keyLength: number, ecb = false): string {
    switch (keyLength) {
      case 16:
        return ecb ? 'aes-128-ecb' : 'aes-128-cbc';
      case 24:
        return ecb ? 'aes-192-ecb' : 'aes-192-cbc';
      case 32:
        return ecb ? 'aes-256-ecb' : 'aes-256-cbc';
      default:
        throw new Error('Invalid key length');
    }
  }
}
