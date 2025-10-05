import { Injectable } from '@angular/core';
import { EncryptionService } from './encryption.service';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  allowedKeys = ['user', 'isLoggedIn','roles']; // Define the allowed keys here

  constructor(private encryptionService: EncryptionService) {}

  setItem(key: string, value: any): void {
    if (!this.allowedKeys.includes(key)) {
      console.error(`Key '${key}' is not allowed.`);
      return;
    }

    const encryptedValue = this.encryptionService.encrypt(
      JSON.stringify(value)
    );
    localStorage.setItem(key, encryptedValue);
  }

  getItem(key: string): any {
    const encryptedValue = localStorage.getItem(key);
    if (encryptedValue) {
      return JSON.parse(this.encryptionService.decrypt(encryptedValue));
    }
    return null;
  }


}
