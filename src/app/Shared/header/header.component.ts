import { Component, OnInit } from '@angular/core';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { CommonModule } from '@angular/common';
import { NotificationsService } from '../notifications.service';
import { SideBarComponent } from "../side-bar/side-bar.component";
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from '../../Auth/Guards-Interceptor/auth.interceptor';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [CommonModule, SideBarComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
  ]
})
export class HeaderComponent implements OnInit {
  isLoggedIn: boolean = false
  userName: string = '';
  activeMenu: string | null = null;
  message: string = '';
  constructor(private authService: AuthServiceService,private route:Router, private notificationService: NotificationsService) { }
  ngOnInit(): void {

    this.isLoggedIn = this.authService.checkLogin();
    if (this.isLoggedIn) {
      this.isLoggedIn = true;
      this.updateLoginState();
    }
  }

  toggleSubMenu() {
    const subMenu1 = document.getElementById('subMenuId1');
    const subMenu2 = document.getElementById('subMenuId2');

    if (subMenu1) {
      subMenu1.classList.toggle('show');
    }

    if (subMenu2) {
      subMenu2.classList.toggle('show');
    }
  }
   updateLoginState() {

    this.isLoggedIn = this.authService.checkLogin();

    if (!this.isLoggedIn) {
      this.userName = '';
      return;
    }

    let token = this.authService.getUser();
    if (token.length===0) {
      console.warn('Token not available after wait');
      return;
    }else{

    }

    const user = this.authService.getUser();
    const userData=user[0].attributes.data
    try {
      if (userData?.userid) {
        this.authService.getUserDetails(userData.userid)
          .subscribe((res: any) => {
            const userDetails = res.data;
            this.userName = `${userDetails?.firstname || ''} ${userDetails?.lastname || ''}`.trim() || 'User';
          })
      }
    } catch (error) {
      console.error('Failed to fetch user details in AppComponent:', error);
      this.userName = 'User';
    }
  }

  logoutConfirmation() {
    const modal: any = document.getElementById('myModal');
    modal.style.display = 'block';
  }

  logoutConfirmed() {
    this.closeModal();
    localStorage.clear();
    this.isLoggedIn=false;
    this.message = 'Logged out successfully!';
    this.notificationService.success(this.message);
    this.route.navigate(['/login'])
  }


  closeModal(): void {
    const modal: any = document.getElementById('myModal');
    modal.style.display = 'none';
  }
}
