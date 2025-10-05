import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';

@Component({
  selector: 'app-footer',
  imports: [CommonModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent implements OnInit {
  isLoggedIn:boolean=false

  constructor(private authService:AuthServiceService){}
  ngOnInit(): void {
    
    this.isLoggedIn = this.authService.checkLogin();
    console.log(this.isLoggedIn,"isss")
    if(this.isLoggedIn){
      this.isLoggedIn=true;
    }
  }
}
