import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NotificationsService } from '../../Shared/notifications.service';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { InnerPagesService } from '../Services/inner-pages.service';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-area-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './area-list.component.html',
  styleUrls: ['./area-list.component.css']
})
export class AreaListComponent implements OnInit {
  selectedType: string = 'zone'; // default view
  areaList: any[] = [];
  zoneList: any[] = [];
  districtList: any[] = [];
  halkaList: any[] = [];
  searchText: string = '';

  currentPage: number = 1;
  itemsPerPage: number = 20;
  totalItems: number = 0;

  isLoading = false;
  deletingId: number | null = null;
  editingItem: any = null;
  isEditing: boolean = false;

  editFormData = {
    name: '',
    code: '',
    parentId: 0,
  };

  constructor(
    private apiService: InnerPagesService,
    private notificationService: NotificationsService,
    private router: Router,
    private authService: AuthServiceService
  ) {}

  ngOnInit(): void {
    this.loadAreaList();
    this.fetchZoneList();
    this.fetchDistrictList();
    this.fetchHalkaList();
  }

  //  Filter (search) + pagination
  get filteredList(): any[] {
    const search = this.searchText.toLowerCase();
    return this.areaList.filter(item =>
      (item.zone_name && item.zone_name.toLowerCase().includes(search)) ||
      (item.district_name && item.district_name.toLowerCase().includes(search)) ||
      (item.halka_name && item.halka_name.toLowerCase().includes(search)) ||
      (item.village_name && item.village_name.toLowerCase().includes(search)) ||
      (item.zone_code && item.zone_code.toLowerCase().includes(search)) ||
      (item.district_code && item.district_code.toLowerCase().includes(search)) ||
      (item.halka_code && item.halka_code.toLowerCase().includes(search)) ||
      (item.village_code && item.village_code.toLowerCase().includes(search))
    );
  }

  get paginatedAreaList(): any[] {
    this.totalItems = this.filteredList.length;
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredList.slice(start, start + this.itemsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  //  Pagination helpers
  getDisplayedPages(): number[] {
    const totalPages = this.totalPages;
    const currentPage = this.currentPage;
    const maxVisiblePages = 5;

    const pages: number[] = [];
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = startPage + maxVisiblePages - 1;

    if (endPage > totalPages) {
      endPage = totalPages;
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  //  Dropdown change
  handleSelectChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.onAreaTypeChange(value);
  }

  async onAreaTypeChange(type: string): Promise<void> {
    this.selectedType = type;
    this.currentPage = 1;
    await this.loadAreaList();
  }

  //  Fetch list based on selected type
  loadAreaList(): void {
    this.isLoading = true;
    this.areaList = [];

    let apiCall;
    if (this.selectedType === 'zone') {
      apiCall = this.apiService.getCustomZoneList();
    } else if (this.selectedType === 'district') {
      apiCall = this.apiService.getCustomDistrictList();
    } else if (this.selectedType === 'halka') {
      apiCall = this.apiService.getCustomHalkaList();
    } else {
      apiCall = this.apiService.getCustomVillageList();
    }

    apiCall.subscribe({
      next: (res: any) => {
        this.areaList = res.sort((a: any, b: any) => (b.created_at || 0) - (a.created_at || 0));
        this.totalItems = this.areaList.length;
      },
      error: () => this.notificationService.error('Failed to load area data.'),
      complete: () => (this.isLoading = false)
    });
  }

  fetchZoneList(): void {
    this.apiService.getCustomZoneList().subscribe({
      next: (res: any) => this.zoneList = res,
      error: () => this.notificationService.error('Failed to load Zone list.')
    });
  }

  fetchDistrictList(): void {
    this.apiService.getCustomDistrictList().subscribe({
      next: (res: any) => this.districtList = res,
      error: () => this.notificationService.error('Failed to load District list.')
    });
  }

  fetchHalkaList(): void {
    this.apiService.getCustomHalkaList().subscribe({
      next: (res: any) => this.halkaList = res,
      error: () => this.notificationService.error('Failed to load Halka list.')
    });
  }

  onEdit(item: any): void {
    this.editingItem = { ...item };

    if (this.selectedType === 'zone') {
      this.editingItem.id = item.zone_id;
      this.editFormData = {
        name: item.zone_name,
        code: item.zone_code,
        parentId: 0
      };
    } else if (this.selectedType === 'district') {
      this.editingItem.id = item.district_id;
      this.editFormData = {
        name: item.district_name,
        code: item.district_code,
        parentId: item.zone_id
      };
    } else if (this.selectedType === 'halka') {
      this.editingItem.id = item.halka_id;
      this.editFormData = {
        name: item.halka_name,
        code: item.halka_code,
        parentId: item.district_id
      };
    } else if (this.selectedType === 'village') {
      this.editingItem.id = item.village_id;
      this.editFormData = {
        name: item.village_name,
        code: item.village_code,
        parentId: item.halka_id
      };
    }

    this.isEditing = true;
  }

  async saveEdit(): Promise<void> {
    if (!this.editingItem) return;
    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(this.editFormData.name)) {
      this.notificationService.error('Name must contain only alphabets (A–Z).');
      return;
    }

    try {
      let payload: any = {};

      if (this.selectedType === 'zone') {
        payload = {
          zone_name: this.editFormData.name,
          zone_code: this.editFormData.code
        };
        await lastValueFrom(this.apiService.updateZone(this.editingItem.id, payload));

      } else if (this.selectedType === 'district') {
        payload = {
          zone_id: this.editFormData.parentId,
          district_name: this.editFormData.name,
          district_code: this.editFormData.code
        };
        await lastValueFrom(this.apiService.updateDistrict(this.editingItem.id, payload));

      } else if (this.selectedType === 'halka') {
        payload = {
          district_id: this.editFormData.parentId,
          halka_name: this.editFormData.name,
          halka_code: this.editFormData.code
        };
        await lastValueFrom(this.apiService.updateHalka(this.editingItem.id, payload));

      } else if (this.selectedType === 'village') {
        payload = {
          halka_id: this.editFormData.parentId,
          village_name: this.editFormData.name,
          village_code: this.editFormData.code
        };
        await lastValueFrom(this.apiService.updateVillage(this.editingItem.id, payload));
      }

      this.isEditing = false;
      this.editingItem = null;
      await this.loadAreaList();

      this.notificationService.success('Updated successfully.');
    } catch (error) {
      this.notificationService.error('Update failed.');
    }
  }

  async deleteItem(id: number): Promise<void> {
    if (!confirm('Are you sure you want to delete this item?')) return;
    this.deletingId = id;

    try {
      if (this.selectedType === 'zone') {
        await lastValueFrom(this.apiService.deleteZone(id));
      } else if (this.selectedType === 'district') {
        await lastValueFrom(this.apiService.deleteDistrict(id));
      } else if (this.selectedType === 'halka') {
        await lastValueFrom(this.apiService.deleteHalka(id));
      } else {
        await lastValueFrom(this.apiService.deleteVillage(id));
      }

      this.notificationService.success('Deleted successfully.');
      await this.loadAreaList();
    } catch (error) {
      this.notificationService.error('Delete failed.');
    } finally {
      this.deletingId = null;
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingItem = null;
  }

  navigateToAddArea(): void {
    this.router.navigate(['main/addarea']);
  }
}
