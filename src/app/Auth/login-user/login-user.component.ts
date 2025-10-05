import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthServiceService } from '../Services/auth-service.service';
import { NotificationsService } from '../../Shared/notifications.service';
import { environment } from '../../../environments/environment';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-login-user',
  imports: [CommonModule, FormsModule, ReactiveFormsModule,],
  templateUrl: './login-user.component.html',
  styleUrl: './login-user.component.css'
})
export class LoginUserComponent {

  email: string = "";
  password: string = "";
  mobile: string = "";
  otp: string = "";
  next: boolean = false;
  user: any = null;
  isLoading: boolean = false;
  otpDisabled: boolean = false;
  showResendButton: boolean = false;

  private timerInterval: any;
  private countdownSeconds = 60;

  constructor(
    private router: Router,
    private authService: AuthServiceService,
    private objectnotification: NotificationsService
  ) { }

  ngOnInit() {
    const loggedIn = this.authService.checkLogin();
    if (loggedIn) {
      this.redirectBasedOnRole();
    } else {
      this.authService.reset();
    }
  }

  onSubmit() {
    if (!this.mobile) {
      this.objectnotification.error("Mobile No. required");
      return;
    }
  
    this.isLoading = true;
  
    this.authService.loginmobile(this.mobile).subscribe({
      next: (res: any) => {
        this.user = res;
        this.isLoading = false;
  
        this.objectnotification.success("OTP sent successfully");
  
        if (!environment.enableOTP) {
          this.redirectBasedOnRole();
        } else {
         
          setTimeout(() => 
            this.startCountdown()
          , 10);
          this.next = true

        }
      },
      error: (err: any) => {
        this.isLoading = false;
        this.next = false;
        console.error("Login error:", err);
        this.objectnotification.error(
          err?.error?.message || "Login failed"
        );
      }
    });
  }
  

  async onSubmitOtp() {
    try {
      this.isLoading = true;


      this.user = await this.authService.verifyOTP(this.otp).subscribe((res: any) => {
        this.isLoading = false;

        this.objectnotification.success("Login successful");
        clearInterval(this.timerInterval);

        this.redirectBasedOnRole();
      })
    } catch (err: any) {
      this.isLoading = false;
      console.error("OTP verification failed:", err);
      this.objectnotification.error("Wrong OTP");
    }
  }

  private redirectBasedOnRole() {
    const role = this.authService.getUserRole();
    console.log("Redirecting user with role:", role);

    if (role === "SuperAdmin") {
      this.router.navigate(["/main"]);
    } else if (["district", "Village", "zone", "halka", "admin", "user"].includes(role)) {
      this.router.navigate(["/main/arearesponse"]);
    } else if (role === "service") {
      this.router.navigate(["genai"]);
    } else {
      this.objectnotification.error("Unauthorized role or no route defined.");
    }
  }


  private startCountdown() {
    const timerElement = document.getElementById("timer");
    if (!timerElement) {
      console.warn("Timer element not found in DOM");
      return;
    }
    this.next=true
    let remainingSeconds = this.countdownSeconds;
    this.otpDisabled = false;
    this.showResendButton = false;

    clearInterval(this.timerInterval);

    this.timerInterval = setInterval(() => {
      const minutes = Math.floor(remainingSeconds / 60);
      const seconds = remainingSeconds % 60;

      timerElement.innerHTML = `${minutes
        .toString()
        .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

      if (remainingSeconds <= 0) {
        clearInterval(this.timerInterval);
        this.otpDisabled = true;
        this.showResendButton = true;
        this.objectnotification.error("OTP expired. Please resend.");
        return;
      }

      remainingSeconds--;
    }, 1000);
  }

  resendOtp() {
    if (!this.mobile) {
      this.objectnotification.error("Mobile number is required");
      return;
    }

    this.isLoading = true;

    this.authService.loginmobile(this.mobile).subscribe({
      next: (res: any) => {
        this.user = res;
        this.isLoading = false;

        this.objectnotification.success("OTP resent successfully.");
        this.otp = "";
        this.otpDisabled = false;
        this.showResendButton = false;

        setTimeout(() => 
          this.startCountdown(), 100);
      },
      error: (err: any) => {
        this.isLoading = false;
        console.error("Resend OTP failed:", err);
        this.objectnotification.error(
          err?.error?.message || "Failed to resend OTP"
        );
      }
    });
  }

}
