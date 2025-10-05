import { HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { AuthServiceService } from './Auth/Services/auth-service.service';
import { NotificationsService } from './Shared/notifications.service';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from "./Shared/header/header.component";
import { FooterComponent } from "./Shared/footer/footer.component";
import { SideBarComponent } from "./Shared/side-bar/side-bar.component";

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent  {
  title = 'esewa-dashboard';
  isLoggedIn: boolean = false;
  constructor(private authService: AuthServiceService, private router: Router,  private notificationService: NotificationsService ) {}

   ngOnInit() {
 setTimeout(() => {
  this.isLoggedIn = this.authService.checkLogin();
  console.log(this.isLoggedIn,'isssssssssssssssss')
  if(this.isLoggedIn){
    this.isLoggedIn=true;
  }
 }, 1000);
   }
}
