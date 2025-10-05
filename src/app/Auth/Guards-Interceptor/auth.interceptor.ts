import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LocalStorageService } from '../../Shared/local-storage.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
constructor(private localStorageService:LocalStorageService){}
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Skip interceptor for login APIs
  if (req.url.includes('/user/loginmobile') || req.url.includes('/user/login')) {
    return next.handle(req);
  }
    const Data = this.getUser(); 
    let TokenUrl=Data[0]?.attributes?.data
    let modifiedReq = req;

    if (Data) {
      modifiedReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${TokenUrl.token}`
        }
      });
    }

    return next.handle(modifiedReq).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('HTTP Error:', error);
        if (error.status === 401) {
          
        }
        return throwError(() => error);
      })
    );
  }
  getUser() {
    let user = this.localStorageService.getItem("user");
    if (typeof user === "string") {
      user = JSON.parse(user);
    }
    return user;
  }
}
