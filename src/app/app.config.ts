import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { AuthInterceptor } from './Auth/Guards-Interceptor/auth.interceptor';
import { RoleGuard } from './Auth/Guards-Interceptor/role.guard';
import { AuthServiceService } from './Auth/Services/auth-service.service';

export const appConfig: ApplicationConfig = {
  
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    // provideHttpClient(withInterceptorsFromDi()),
    // AuthServiceService,
    RoleGuard 
  ]
  
};
