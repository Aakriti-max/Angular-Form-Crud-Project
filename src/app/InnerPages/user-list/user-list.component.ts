import { Component, OnInit, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from "@angular/forms";

import { AuthServiceService } from "../../Auth/Services/auth-service.service";
import { NotificationsService } from "../../Shared/notifications.service";
import { InnerPagesService } from "../Services/inner-pages.service";

declare var $: any;
interface RoleInfo {
  roles: string;
  labels: string;
}

@Component({
  selector: "app-user-list",
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: "./user-list.component.html",
  styleUrls: ["./user-list.component.css"],
})
export class UserListComponent implements OnInit {
  users: any[] = [];
  commonID: number | null = null;
  selectedUser: any = {};
  userForm: FormGroup;
  editUserForm: FormGroup;
  searchTerm: string = '';
  currentPage: number = 1;
  itemsPerPage: number = 1000;
  rolesOptions = ['Village', 'Zone', 'District', 'Halka'];
  areaOptions: any[] = [];
  isAreaLoading: boolean = false;

  @Input() isLoading: boolean = true;
  @Input() isAddingNew: boolean = false;
  @Input() isEditing: boolean = false;
  @Input() message: string = '';

  constructor(
    private authService: AuthServiceService,
    private fb: FormBuilder,
    private notificationService: NotificationsService,
    private innerPages: InnerPagesService
  ) {
    if (!authService.checkLogin()) {
      authService.logout();
    }

    this.userForm = this.fb.group({
      firstname: ['', [Validators.required, Validators.minLength(3), Validators.pattern('^[A-Za-z]+$')]],
      lastname: ['', [Validators.required, Validators.minLength(3), Validators.pattern('^[A-Za-z]+$')]],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      roles: ['', Validators.required],
      areaId: ['', Validators.required]
    });

    this.editUserForm = this.fb.group({
      userid: ['', [Validators.required]],
      firstname: ['', [Validators.required, Validators.minLength(3), Validators.pattern('^[A-Za-z]+$')]],
      lastname: ['', [Validators.required, Validators.minLength(3), Validators.pattern('^[A-Za-z]+$')]],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      role: ['', Validators.required],
      areaId: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.getUserList();
  }

  // Pagination helpers
  get paginatedUsers(): any[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.users.slice(start, end);
  }

  get filteredUsers(): any[] {
    const search = this.searchTerm.toLowerCase();
    const filtered = this.users.filter(user =>
      `${user.firstname} ${user.lastname}`.toLowerCase().includes(search) ||
      (user.roles && user.roles.toLowerCase().includes(search)) ||
      (user.labels && user.labels.toLowerCase().includes(search)) ||
      (user.mobile && user.mobile.toLowerCase().includes(search))
    );

    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return filtered.slice(start, end);
  }

  get totalPages(): number {
    const search = this.searchTerm.toLowerCase();
    const filtered = this.users.filter(user =>
      `${user.firstname} ${user.lastname}`.toLowerCase().includes(search) ||
      (user.roles && user.roles.toLowerCase().includes(search)) ||
      (user.labels && user.labels.toLowerCase().includes(search)) ||
      (user.mobile && user.mobile.toLowerCase().includes(search))
    );
    return Math.ceil(filtered.length / this.itemsPerPage);
  }

  refreshUserList() {
    this.isLoading = true;
    this.searchTerm = '';
    this.currentPage = 1;
    this.getUserList();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  getUserList() {
    this.isLoading = true;
    this.innerPages.fetchUserList().subscribe({
      next: (res: any) => {
        this.users = res.data?.[0]?.attributes?.data || [];
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  resetErrorMessage() {
    setTimeout(() => {
      this.message = '';
    }, 2000);
  }

  addNewUser() {
    if (!this.userForm.valid) {
      this.notificationService.error("Please fill all required fields.");
      return;
    }

    this.isAddingNew = true;
    const formValues = this.userForm.value;
    const payload = {
      firstname: formValues.firstname,
      lastname: formValues.lastname,
      mobile: formValues.mobile,
      roles: formValues.roles,
      labeltype: formValues.roles,
      labelid: formValues.areaId
    };

    this.innerPages.createUser(payload).subscribe({
      next: () => {
        this.notificationService.success('User added successfully!');
        $('#clodeAddUserModalBtn').click();
        this.userForm.reset();
        this.areaOptions = [];
        this.getUserList();
        this.isAddingNew = false;
        this.resetErrorMessage();
      },
      error: (err: any) => {
        const backendMsg = err?.error?.errors?.[0]?.detail || 'Error adding user.';
        this.notificationService.error(backendMsg);
        this.isAddingNew = false;
        this.resetErrorMessage();
      }
    });
  }

  onAddUserRoleChange(role: string) {
    if (!role) {
      this.areaOptions = [];
      this.userForm.patchValue({ areaId: '' });
      return;
    }

    this.isAreaLoading = true;
    this.areaOptions = [];
    this.userForm.patchValue({ areaId: '' });

    let apiCall: any;
    switch (role) {
      case 'Village': apiCall = this.innerPages.getVillageList(); break;
      case 'Halka': apiCall = this.innerPages.getHalkaList(); break;
      case 'District': apiCall = this.innerPages.getDistrictList(); break;
      case 'Zone': apiCall = this.innerPages.getzoneList(); break;
      default:
        this.isAreaLoading = false;
        return;
    }

    apiCall.subscribe({
      next: (list: any[]) => {
        this.areaOptions = list || [];
        this.isAreaLoading = false;
      },
      error: () => this.isAreaLoading = false
    });
  }

  openEditUser(user: any) {
    this.selectedUser = user;
    this.editUserForm.patchValue({
      userid: user.userid,
      firstname: user.firstname,
      lastname: user.lastname,
      mobile: user.mobile,
      role: Array.isArray(user.roles) ? user.roles[0] : user.roles,
      areaId: ''
    });

    const roleInfo: RoleInfo = {
      roles: Array.isArray(user.roles) ? user.roles[0] : user.roles,
      labels: user.labels
    };

    this.onrolesChange(roleInfo);
  }

  onrolesChange(roleInfo: RoleInfo) {
    if (!roleInfo?.roles) {
      this.areaOptions = [];
      this.editUserForm.patchValue({ areaId: '' });
      return;
    }

    this.isAreaLoading = true;
    this.areaOptions = [];
    this.editUserForm.patchValue({ areaId: '' });

    let apiCall: any;
    switch (roleInfo.roles) {
      case 'Village': apiCall = this.innerPages.getVillageList(); break;
      case 'Halka': apiCall = this.innerPages.getHalkaList(); break;
      case 'District': apiCall = this.innerPages.getDistrictList(); break;
      case 'Zone': apiCall = this.innerPages.getzoneList(); break;
      default:
        this.isAreaLoading = false;
        return;
    }

    apiCall.subscribe({
      next: (list: any[]) => {
        this.areaOptions = list || [];
        const key = roleInfo.roles === 'Village' ? 'village_name'
                  : roleInfo.roles === 'Halka' ? 'halka_name'
                  : roleInfo.roles === 'District' ? 'district_name'
                  : 'zone_name';

        const filtered = this.areaOptions.filter(item => item[key] === roleInfo.labels);
        const selectedId = filtered[0]?.id || null;
        this.commonID = selectedId;
        this.editUserForm.patchValue({ areaId: selectedId ? String(selectedId) : '' });
        this.isAreaLoading = false;
      },
      error: () => this.isAreaLoading = false
    });
  }

  editUser() {
    if (!this.editUserForm.valid) {
      this.notificationService.error("Please fill all required fields.");
      return;
    }

    this.isEditing = true;
    const u = this.editUserForm.value;

    const payload = {
      userid: u.userid,
      firstname: u.firstname,
      lastname: u.lastname,
      mobile: u.mobile,
      roles: [u.role],
      labeltype: u.role,
      labelid: u.areaId || this.selectedUser.labelid
    };

    this.innerPages.updateUser(payload).subscribe({
      next: (response: any) => {
        const message = response?.[0]?.attributes?.data?.message || 'User updated successfully!';
        if (message.toLowerCase().includes('success')) {
          this.notificationService.success(message);
          $('#clodeEditUserModalBtn').click();

          const index = this.users.findIndex(user => user.userid === u.userid);
          if (index !== -1) {
            this.users[index] = {
              ...this.users[index],
              firstname: u.firstname,
              lastname: u.lastname,
              mobile: u.mobile,
              roles: u.role,
              labels: this.areaOptions.find(a => String(a.id) === u.areaId)?.name || this.users[index].labels
            };
          }

          this.getUserList();
          this.editUserForm.reset();
        } else {
          this.notificationService.error(message);
        }

        this.isEditing = false;
        this.resetErrorMessage();
      },
      error: (err: any) => {
        this.isEditing = false;
        this.resetErrorMessage();
        const backendMsg = err?.error?.errors?.[0]?.detail || err?.error?.message || 'Unexpected server error. Please try again.';
        this.notificationService.error(backendMsg);
      }
    });
  }
}
