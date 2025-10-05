import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { CommonModule } from '@angular/common';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { NotificationsService } from '../../Shared/notifications.service';
import { InnerPagesService } from '../Services/inner-pages.service';


@Component({
  selector: 'app-changepassword',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './changepassword.component.html',
  styleUrl: './changepassword.component.css'
})
export class ChangepasswordComponent implements OnInit {

  changePasswordForm!: FormGroup
  userData: any;
  message: string = '';
  error: string = '';
  showOldPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthServiceService,
    private objectnotification: NotificationsService,
    private innerService: InnerPagesService
  ) {

  }

  async ngOnInit() {
    this.changePasswordForm = this.fb.group({
      userid: [''],
      name: [{ value: '', disabled: true }],
      oldPassword: [''],
      newPassword: [''],
      confirmPassword: ['']
    });
    const user = this.authService.getUser();

    if (!user?.userid) {
      this.error = 'User not logged in.';
      return;
    }

    try {
      await this.authService.getUserDetails(user.userid).subscribe((res: any) => {
        this.userData = res;
      })

      // Update form controls with fetched data instead of recreating the form
      this.changePasswordForm.patchValue({
        userid: user.userid,
        // name: `${userDetails.firstname || ''} ${userDetails.lastname || ''}`.trim()
      });

      // Add validators dynamically if needed
      this.changePasswordForm.get('userid')?.setValidators(Validators.required);
      this.changePasswordForm.get('oldPassword')?.setValidators(Validators.required);
      this.changePasswordForm.get('newPassword')?.setValidators([Validators.required, Validators.minLength(6)]);
      this.changePasswordForm.get('confirmPassword')?.setValidators(Validators.required);

      this.changePasswordForm.get('userid')?.updateValueAndValidity();
      this.changePasswordForm.get('oldPassword')?.updateValueAndValidity();
      this.changePasswordForm.get('newPassword')?.updateValueAndValidity();
      this.changePasswordForm.get('confirmPassword')?.updateValueAndValidity();

    } catch (err) {
      console.error('Error fetching user details:', err);
      this.error = 'Failed to load user info.';
    }
  }


  async onSubmit() {
    if (this.changePasswordForm.valid) {
      this.message = '';
      this.error = '';
      const form = this.changePasswordForm.getRawValue();

      if (form.newPassword !== form.confirmPassword) {
        this.error = 'New password and confirm password do not match.';
        this.objectnotification.error(this.error);
        return;
      }

      try {
        const payload = {
          userid: form.userid,
          oldPassword: form.oldPassword,
          newPassword: form.newPassword
        };

        this.innerService.updatePassword(payload).subscribe((res: any) => {
          const response = res
          if (response?.success) {
            this.message = response.data?.message || 'Password updated successfully.';
            this.objectnotification.success(this.message);
            this.changePasswordForm.reset();
          } else {
            this.error = response.message || 'Password update failed. Please try again.';
            this.objectnotification.error(this.error);
          }
        })
      } catch (error: any) {
        console.error('Error changing password:', error);
        this.error = error?.message || 'Something went wrong. Please try again.';
        this.objectnotification.error(this.error);
      }

    } else {
      this.error = 'Please fill all required fields correctly.';
      this.objectnotification.error(this.error);
    }
  }
}