import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EncryptionService {

  constructor() { }private key: string = 'secret-key';

  encrypt(data: string): string {
    let encryptedData = '';
    for (let i = 0; i < data.length; i++) {
      encryptedData += String.fromCharCode(
        data.charCodeAt(i) ^ this.key.charCodeAt(i % this.key.length)
      );
    }
    return encryptedData;
  }

  decrypt(encryptedData: string): string {
    let decryptedData = '';
    for (let i = 0; i < encryptedData.length; i++) {
      decryptedData += String.fromCharCode(
        encryptedData.charCodeAt(i) ^ this.key.charCodeAt(i % this.key.length)
      );
    }
    return decryptedData;
  }
}
