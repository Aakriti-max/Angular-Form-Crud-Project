import { Routes } from '@angular/router';
import { LoginUserComponent } from './Auth/login-user/login-user.component';
import { SuperadminviewComponent } from './InnerPages/superadminview/superadminview.component';
import { RoleGuard } from './Auth/Guards-Interceptor/role.guard';
import { ChangepasswordComponent } from './InnerPages/changepassword/changepassword.component';
import { UserProfileComponent } from './InnerPages/user-profile/user-profile.component';
import { UserListComponent } from './InnerPages/user-list/user-list.component';
import { BronzeCitizenProfileListComponent } from './InnerPages/bronze-citizen-profile-list/bronze-citizen-profile-list.component';
import { UserCoordinatorComponent } from './InnerPages/user-coordinator/user-coordinator.component';
import { AreaResponseComponent } from './InnerPages/arearesponse/arearesponse.component';
import { AddAreaComponent } from './InnerPages/add-area/add-area.component';
import { AreaListComponent } from './InnerPages/area-list/area-list.component';
import { UnauthorizedComponent } from './Shared/unauthorized/unauthorized.component';
import { HomeMainComponent } from './InnerPages/home-main/home-main.component';
import { ListingComponent } from './InnerPages/listing/listing.component';

export const routes: Routes = [

    {
       path: 'change-password',
      component: ChangepasswordComponent,

    },
  {
    path: 'login',
    component: LoginUserComponent,
  },
  {
    path: 'unauthorized',
    component: UnauthorizedComponent,
  },
  {
    path: 'main',
    component: HomeMainComponent,
    children: [
       {
        path: '',
        component: SuperadminviewComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] }
      },
      {
        path: 'arealist',
        component: AreaListComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] }
      },
     
      {
        path: 'addarea',
        component: AddAreaComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] }
      },
      {
        path: 'arearesponse',
        component: AreaResponseComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin', 'Village', 'Service', 'User', 'Halka', 'District', 'Zone'] }
      },
      {
        path: 'user-coordinator',
        component: UserCoordinatorComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] }
      },
      {
        path: 'bronze-profile-list',
        component: BronzeCitizenProfileListComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin', 'Village'] }
      },

      {
        path: 'user-list',
        component: UserListComponent,

      },
      {
        path: 'user-profile',
        component: UserProfileComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] }
      },
            {
        path: 'listing',
        component: ListingComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] }
      },
    ]
  },
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: '/login'
  },

]
