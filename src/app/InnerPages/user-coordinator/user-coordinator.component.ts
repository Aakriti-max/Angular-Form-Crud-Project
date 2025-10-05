import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InnerPagesService } from '../Services/inner-pages.service';

@Component({
  selector: 'app-user-coordinator',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './user-coordinator.component.html',
  styleUrls: ['./user-coordinator.component.css'],
})
export class UserCoordinatorComponent implements OnInit {
  coordinators: any[] = [];
  filteredData: any[] = [];
  selectedType: string = 'Zone';
  zoneSearch: string = '';
  districtSearch: string = '';
  halkaSearch: string = '';
  villageSearch: string = '';
  currentPage: number = 1;
  pageSize: number = 1000;

  constructor(private innerPagesService:InnerPagesService) {}

  ngOnInit(): void {
    this.fetchData();
  }

  get paginatedData(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredData.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredData.length / this.pageSize);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  fetchData() {
    this.innerPagesService.getCoordinatorData().subscribe({
      next: (data: any[]) => {
        this.coordinators = data;
        this.filterData();
      },
      error: (error: any) => {
        console.error('Error fetching data', error);
      }
    });
  }
  

  filterData() {
    const zone = this.zoneSearch.toLowerCase();
    const district = this.districtSearch.toLowerCase();
    const halka = this.halkaSearch.toLowerCase();
    const village = this.villageSearch.toLowerCase();

    this.filteredData = this.coordinators.filter((item) => {
      switch (this.selectedType) {
        case 'Zone':
          return (
            item.labeltype === 'Zone' &&
            item.zone_name?.toLowerCase().includes(zone)
          );
        case 'District':
          return (
            item.labeltype === 'District' &&
            item.district_name?.toLowerCase().includes(district)
          );
        case 'Halka':
          return (
            item.labeltype === 'Halka' &&
            item.halka_name?.toLowerCase().includes(halka)
          );
        case 'Village':
          return (
            item.labeltype === 'Village' &&
            item.village_name?.toLowerCase().includes(village)
          );
        default:
          return true;
      }
    });
  }

  onTypeChange() {
    this.zoneSearch = '';
    this.districtSearch = '';
    this.halkaSearch = '';
    this.villageSearch = '';
    this.filterData();
  }

  refreshData() {
    this.zoneSearch = '';
    this.districtSearch = '';
    this.halkaSearch = '';
    this.villageSearch = '';
    this.fetchData();
  }
}
