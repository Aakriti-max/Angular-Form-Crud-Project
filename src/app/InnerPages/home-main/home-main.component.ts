import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from "../../Shared/header/header.component";
import { FooterComponent } from "../../Shared/footer/footer.component";
import { RouterOutlet } from '@angular/router';
import { SuperadminviewComponent } from "../superadminview/superadminview.component";
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home-main',
  imports: [HeaderComponent, FooterComponent, CommonModule, RouterOutlet],
  templateUrl: './home-main.component.html',
  styleUrl: './home-main.component.css'
})
export class HomeMainComponent implements OnInit {
  superadmin:boolean=false
  localRoles:boolean=false
  service:boolean=false
  constructor(private authService:AuthServiceService){}
  ngOnInit(): void {
    // this.redirectBasedOnRole()
  }


   redirectBasedOnRole() {
    const role = this.authService.getUserRole();
    console.log("Redirecting user with role:", role);
    if (role === "SuperAdmin") {
      this.superadmin=true
    } else if (["district", "Village", "zone", "halka", "admin", "user"].includes(role)) {
      this.localRoles=true
    } else if (role === "service") {
      this.service=true;
    }
  }
}
