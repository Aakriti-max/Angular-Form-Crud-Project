import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';
@Injectable({
  providedIn: 'root'
})
export class NotificationsService {
  public SwalToast: any;

  constructor() {
    this.SwalToast = Swal.mixin({
      toast: true,
      position: 'bottom-end',
      showConfirmButton: false,
      timer: 5000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });
  }

  info(message: string): void {
    this.SwalToast.fire({
      icon: 'info',
      title: message,
    });
  }

  error(message: string): void {
    this.SwalToast.fire({
      icon: 'error',
      title: message,
    });
  }

  warning(message: string): void {
    this.SwalToast.fire({
      icon: 'warning',
      title: message,
    });
  }

  success(message: string): void {
    this.SwalToast.fire({
      icon: 'success',
      title: message,
    });
  }
}
