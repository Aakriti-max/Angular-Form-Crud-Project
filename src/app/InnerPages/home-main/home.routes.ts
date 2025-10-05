import { Routes } from '@angular/router';
import { RoleGuard } from '../../Auth/Guards-Interceptor/role.guard';
import { LoginUserComponent } from '../../Auth/login-user/login-user.component';
import { UnauthorizedComponent } from '../../Shared/unauthorized/unauthorized.component';
import { AddAreaComponent } from '../add-area/add-area.component';
import { AreaListComponent } from '../area-list/area-list.component';
import { AreaResponseComponent } from '../arearesponse/arearesponse.component';
import { BronzeCitizenProfileListComponent } from '../bronze-citizen-profile-list/bronze-citizen-profile-list.component';
import { ChangepasswordComponent } from '../changepassword/changepassword.component';
import { SuperadminviewComponent } from '../superadminview/superadminview.component';
import { UserCoordinatorComponent } from '../user-coordinator/user-coordinator.component';
import { UserListComponent } from '../user-list/user-list.component';
import { UserProfileComponent } from '../user-profile/user-profile.component';
import { HomeMainComponent } from './home-main.component';


export const homeroutes: Routes = [
    {
        path: '',
        component: HomeMainComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] },
      
      },
      {
        path: 'arealist',
        component:AreaListComponent,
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
        data: { roles: ['SuperAdmin', 'Village', 'Service', 'User','Halka','District','Zone'] }
      },
       {
        path: 'user-coordinator',
        component:UserCoordinatorComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] }
      },
       {
        path: 'bronze-profile-list',
        component: BronzeCitizenProfileListComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin','Village'] }
      },
     
      {
        path: 'user-list',
        component: UserListComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] }
      },
      {
        path: 'user-profile',
        component: UserProfileComponent,
        canActivate: [RoleGuard],
        data: { roles: ['SuperAdmin'] }
      },
      {
         path: 'change-password',
        component: ChangepasswordComponent,
      
      },
    ]
