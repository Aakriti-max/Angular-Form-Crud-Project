import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { InnerPagesService } from '../Services/inner-pages.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css'],
})
export class UserProfileComponent implements OnInit {
  user: any = null;
  userDetails: any = null;

  constructor(private innerPagesService:InnerPagesService,private authService:AuthServiceService) {}

  async ngOnInit() {
    this.user = this.authService.getUser();
    try {
      if (this.user && this.user.userid) {
        this.userDetails = await this.innerPagesService.getUserDetails(this.user.userid);
      }
    } catch (error) {
      console.error("Failed to load user details:", error);
    }
  }
}
