import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { NavigationEnd, Router } from '@angular/router';
import { NotificationsService } from '../notifications.service';

@Component({
  selector: 'app-side-bar',
  imports: [CommonModule],
  standalone :true,
  templateUrl: './side-bar.component.html',
  styleUrl: './side-bar.component.css'
})
export class SideBarComponent {
  title = 'esewa-dashboard';
  aryan:boolean=false
  isLoggedIn: boolean = false;
  userName: string = '';
  dropdownOpen = false;
  activeMenu: string | null = null;
    message: string = ''; 

  constructor(private authService: AuthServiceService, private router: Router,  private notificationService: NotificationsService ) {}

   ngOnInit() {   
    this.isLoggedIn = this.authService.checkLogin();
    if(this.isLoggedIn){
      this.isLoggedIn=true;
    }
  }


  


  goToPage(PageUrl: any, queryParams: any = null) {
    if (queryParams && Object.keys(queryParams).length > 0) {
      this.router.navigate([PageUrl], { queryParams });
    } else {
      this.router.navigate([PageUrl]);
    }
  }

  toggleMenu(menuId: string): void {
    this.activeMenu = this.activeMenu === menuId ? null : menuId;
  }

  navigateToProfile(): void {
    this.router.navigate(['/user-profile']);
  }
  navigateTochangepassword(): void{
    this.router.navigate(['/change-password']);
  }
  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
  }

  toggleSidebar(): void {
    // Implement sidebar toggle logic here
  }
  citizendashboard(): boolean {
    const Mainroles = this.authService.getUserRoles();
   let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('SuperAdmin')|| roles.roles[0].includes('Village') ||roles.roles[0].includes('Halka') || roles.roles[0].includes('User') ||roles.roles[0].includes('Zone')||roles.roles[0].includes('District');
  }
  usercoordinator(): boolean {
    const Mainroles = this.authService.getUserRoles();
    let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('SuperAdmin');
  }
   listing(): boolean {
    const Mainroles = this.authService.getUserRoles();
    let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('SuperAdmin');
  }
   addarea(): boolean {
    const Mainroles = this.authService.getUserRoles();
    let roles= Mainroles[0].attributes.data
    return   roles.roles[0].includes('SuperAdmin');
  }
   Bronzecitizendashboard(): boolean {
    const Mainroles = this.authService.getUserRoles();
    let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('Village');
  }
     usersbm(): boolean {
      const Mainroles = this.authService.getUserRoles();
   let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('SuperAdmin') | roles.roles[0].includes('Halka')|| roles.roles[0].includes('Village');
  }
    reports(): boolean {
      const Mainroles = this.authService.getUserRoles();
   let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('SuperAdmin') ||  roles.roles[0].includes('User') ;
  }
   GENAI(): boolean {
    const Mainroles = this.authService.getUserRoles();
    let roles= Mainroles[0].attributes.data
    return roles.roles[0].includes('Halka')||  roles.roles[0].includes('District')|| roles.roles[0].includes('Zone')||  roles.roles[0].includes('Village');
  }
  CitizenrPofileList(): boolean {
    const Mainroles = this.authService.getUserRoles();
    let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('SuperAdmin') ;
  }
  USERS(): boolean {
    const Mainroles = this.authService.getUserRoles();
    let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('SuperAdmin') ;
  }
   SuperAdmin(): boolean {
     const Mainroles = this.authService.getUserRoles();
    let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('SuperAdmin') ;
  }
    editAdmin(): boolean {
      const Mainroles = this.authService.getUserRoles();
   let roles= Mainroles[0].attributes.data
    return roles.roles[0].includes('SuperAdmin') ;
  }
  COMP(): boolean {
    const Mainroles = this.authService.getUserRoles();
    let roles= Mainroles[0].attributes.data
    return  roles.roles[0].includes('SuperAdmin') ;
  }

}
