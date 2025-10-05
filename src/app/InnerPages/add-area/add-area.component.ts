import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { NotificationsService } from '../../Shared/notifications.service';
import { InnerPagesService } from '../Services/inner-pages.service';

@Component({
  selector: 'app-add-area',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-area.component.html',
  styleUrls: ['./add-area.component.css']
})
export class AddAreaComponent implements OnInit {
  zoneForm!: FormGroup;
  selectedType: string = '';

  halkaList: any[] = [];
  districtList: any[] = [];
  zoneList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private apiService: InnerPagesService,
    private authService: AuthServiceService,
    private notificationService: NotificationsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.zoneForm = this.fb.group({
      area_type: ['', Validators.required],

      halka_id: [''],
      village_name: ['', [Validators.pattern('^[a-zA-Z ]+$')]],
      village_code: [''],

      district_id: [''],
      halka_name: ['', [Validators.pattern('^[a-zA-Z ]+$')]],
      halka_code: [''],

      zone_id: [''],
      district_name: ['', [Validators.pattern('^[a-zA-Z ]+$')]],
      district_code: [''],

      zone_name: ['', [Validators.pattern('^[a-zA-Z ]+$')]],
      zone_code: ['']
    });
  }

  handleSelectChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.onAreaTypeChange(value);
  }

  onAreaTypeChange(type: string): void {
    this.selectedType = type;
    this.zoneForm.reset({ area_type: type });

    switch (type) {
      case 'village':
        this.fetchHalkaList();
        this.setValidators(['halka_id', 'village_name', 'village_code']);
        break;

      case 'halka':
        this.fetchDistrictList();
        this.setValidators(['district_id', 'halka_name', 'halka_code']);
        break;

      case 'district':
        this.fetchZoneList();
        this.setValidators(['zone_id', 'district_name', 'district_code']);
        break;

      case 'zone':
        this.setValidators(['zone_name', 'zone_code']);
        break;

      default:
        this.notificationService.error('Invalid area type selected.');
    }
  }

  private setValidators(requiredFields: string[]): void {
    const allFields = [
      'halka_id','village_name','village_code',
      'district_id','halka_name','halka_code',
      'zone_id','district_name','district_code',
      'zone_name','zone_code'
    ];

    allFields.forEach(field => {
      const control = this.zoneForm.get(field);
      if (!control) return;

      if (requiredFields.includes(field)) {
        control.setValidators([
          Validators.required,
          ...(field.includes('name') ? [Validators.pattern('^[a-zA-Z ]+$')] : [])
        ]);
      } else {
        control.clearValidators();
      }
      control.updateValueAndValidity();
    });
  }

  onSubmit(): void {
    if (this.zoneForm.invalid) {
      this.notificationService.error('Please fill all required fields correctly.');
      return;
    }

    const formData = this.zoneForm.value;
    let payload: any = {};
    let request$: any;

    switch (this.selectedType) {
      case 'village':
        payload = {
          halka_id: formData.halka_id,
          village_name: formData.village_name.trim(),
          village_code: formData.village_code.trim()
        };
        request$ = this.apiService.CreateVillageData(payload);
        break;

      case 'halka':
        payload = {
          district_id: formData.district_id,
          halka_name: formData.halka_name.trim(),
          halka_code: formData.halka_code.trim()
        };
        request$ = this.apiService.CreateHalkaData(payload);
        break;

      case 'district':
        payload = {
          zone_id: formData.zone_id,
          district_name: formData.district_name.trim(),
          district_code: formData.district_code.trim()
        };
        request$ = this.apiService.CreateDistrictData(payload);
        break;

      case 'zone':
        payload = {
          zone_name: formData.zone_name.trim(),
          zone_code: formData.zone_code.trim()
        };
        request$ = this.apiService.CreateZoneData(payload);
        break;

      default:
        this.notificationService.error('Please select a valid area type.');
    }

    if (request$) {
      request$.subscribe({
        next: (res: any) => this.handleResponse(res),
        error: () => {
          this.notificationService.error('Something went wrong during submission.');
        }
      });
    }
  }

  private handleResponse(res: any): void {
    if (res?.success) {
      this.notificationService.success(res.message || 'Submitted successfully!');
      this.initForm();
      this.selectedType = '';
      this.router.navigate(['main/arealist']);
    } else {
      this.notificationService.error(res?.message || 'Submission failed.');
    }
  }

  private fetchHalkaList(): void {
    this.apiService.getHalkaList().subscribe({
      next: (res: any) => {
        this.halkaList = res || [];
      },
      error: () => {
        this.notificationService.error('Failed to load Halka list.');
      }
    });
  }

  private fetchDistrictList(): void {
    this.apiService.getDistrictList().subscribe({
      next: (res: any) => {
        this.districtList = res || [];
      },
      error: () => {
        this.notificationService.error('Failed to load District list.');
      }
    });
  }

  private fetchZoneList(): void {
    this.apiService.getzoneList().subscribe({
      next: (res: any) => {
        this.zoneList = res  || [];
      },
      error: () => {
        this.notificationService.error('Failed to load Zone list.');
      }
    });
  }
}
