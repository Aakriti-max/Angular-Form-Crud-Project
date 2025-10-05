import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorageService } from '../../Shared/local-storage.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, catchError, map, throwError } from 'rxjs';
import axios from 'axios';

@Injectable({
  providedIn: 'root'
})
export class AuthServiceService {
  private isLoggedIn: boolean = false;
  apiURl=environment.apiUrl;
  constructor(
    private router: Router,
    private localStorageService: LocalStorageService,
    private http:HttpClient,
  ) {}
  
  //Login
  login(username: string, password: string): Observable<any> {
    return this.http.post<any>('/user/login', { username, password }).pipe(
      map(user => {
        this.localStorageService.setItem("user", user?.data[0].attributes.data);
  
        if (!environment.enableOTP) {
          this.isLoggedIn = true;
          this.localStorageService.setItem("isLoggedIn", "true");
        }
  
        return user;
      }),
      catchError((error: HttpErrorResponse) => {
        console.error("HTTP error:", error.status, error.message);
        return throwError(() => new Error(error.error?.message || 'Login failed. Please try again.'));
      })
    );
  }
  
loginmobile(mobile: any): Observable<any> {
  return this.http.post<any>(`${this.apiURl}/user/loginmobile`, { mobile }).pipe(
    map(user => {
      this.localStorageService.setItem("user", user?.data);

      if (!environment.enableOTP) {
        this.isLoggedIn = true;
        this.localStorageService.setItem("isLoggedIn", "true");
      }

      return user; // returns to component
    }),
    catchError((error: HttpErrorResponse) => {
      console.error("HTTP error:", error);
      return throwError(() => new Error(error.error?.message || 'Login failed. Please try again.'));
    })
  );
}



verifyOTP(OTP: any): Observable<any> {
  const user = this.getUser();
  console.log(user)
  const token = user[0].attributes.data

  if (!token.token) {
    return throwError(() => new Error('Missing token for OTP verification'));
  }

  const data = {
    userid: token.userid,
    otp: OTP,
  };
  return this.http.post<any>(`${this.apiURl}/user/verifyotp`, data).pipe(
    map(res => {
      this.isLoggedIn = true;
      this.localStorageService.setItem('isLoggedIn', 'true');
      return res;
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('HTTP error:', error.status, error.message);
      return throwError(() => new Error(error.error?.message || 'OTP verification failed.'));
    })
  );
}


  logout() {
    this.reset();
    this.router.navigate(["/login"]);
  }

  checkLogin() {
    this.isLoggedIn =
      this.localStorageService.getItem("isLoggedIn") === "true";
    if (this.isLoggedIn) {
      return true;
    } else {
      this.logout();
      return false;
    }
  }

  reset() {
    localStorage.clear();
    this.isLoggedIn = false;
  }

  getUser() {
    let user = this.localStorageService.getItem("user");
    if (typeof user === "string") {
      user = JSON.parse(user);
    }
    return user;
  }

  getUserRoles(): any[] {
    const user = this.getUser();
    return Array.isArray(user) ? user : [];
  }

 getUserRole(): string {
  const roles = this.getUserRoles();
  return roles.length > 0 ? roles[0].attributes.data.roles[0]  : '';
}


  isInRole(role: string): boolean {
    return this.getUserRoles().includes(role);
  }

  allowValidRoles(roles:any, allowedRoles:any) {
        roles = roles.map((r:string) => r.toLowerCase());
        allowedRoles = allowedRoles.map((r:string) => r.toLowerCase());
        if (allowedRoles.some((r:string) => roles.indexOf(r) >= 0)) {
            return true;
        } else {
            return false;
        }
    }

    checkAllowedRoutes(roles:any){
        const allowedRoles=this.getUserRoles();
        const check=this.allowValidRoles(roles,allowedRoles);
        return check;
    }

  getAllowedRoutes(): string[] {
    const role = this.getUserRole();
    switch (role) {
      case "SuperAdmin":
        return [
          "/citizen-profile-list",
          "/dashboard",
          "/genai",
          "/reports",
          "/user-list",
          "/user-profile",
        ];
      case "admin":
        return [
          "/dashboard",
          "/reports",
          "/user-list",
          "/user-profile",
        ];
    case "User":
    return [
        "/dashboard",
        "/reports",
    ];
      case "service":
        return ["/genai"];
      default:
        return [];
    }
  }
 
  getUserDetails(userid: string): Observable<any> {
    const apiUrl = `${environment.apiUrl}/user/details?userid=${userid}`;
    return this.http.get(apiUrl).pipe(
      map((response: any) => 
        response?.data[0].attributes ),
      catchError((error: any) => {
        console.error('Error fetching user details:', error);
        return throwError(() => error);
      })
    );
  }


}
