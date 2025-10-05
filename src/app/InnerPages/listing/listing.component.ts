import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { InnerPagesService } from '../Services/inner-pages.service';

@Component({
  selector: 'app-listing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './listing.component.html',
  styleUrls: ['./listing.component.css']
})
export class ListingComponent implements OnInit {
  listingData: any[] = [];
  loading = true;
  error: string | null = null;

  currentPage = 1;
  pageSize = 100;
  searchText = '';

  Math = Math;

  constructor(private innerPageService: InnerPagesService) {}

  ngOnInit(): void {
    this.fetchListingData();
  }
fetchListingData(): void {
  this.innerPageService.getListingData().subscribe({
    next: (res: any[]) => {
      // Extract the inner data array
      this.listingData = res?.[0]?.attributes?.data || [];
      this.loading = false;
      console.log("Processed listing data:", this.listingData);
    },
    error: (err: any) => {
      console.error("Failed to load listing data", err);
      this.error = 'Failed to load data';
      this.loading = false;
    }
  });
}


  downloadExcel(): void {
    const cleanedData = this.filteredData.map(({ userid, ...rest }) => rest);
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(cleanedData);
    const workbook: XLSX.WorkBook = { Sheets: { data: worksheet }, SheetNames: ['data'] };

    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(data, 'survey_answers_2025.xlsx');
  }

  get filteredData(): any[] {
    return this.listingData.filter(item =>
      Object.values(item).some(val =>
        val?.toString().toLowerCase().includes(this.searchText.toLowerCase())
      )
    );
  }

  get paginatedData(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredData.slice(start, start + this.pageSize);
  }

  changePage(page: number) {
    this.currentPage = page;
  }

  refreshData(): void {
    this.loading = true;
    this.error = null;
    this.fetchListingData();
    this.searchText = '';
    this.currentPage = 1;
  }

  get totalPages(): number {
    return Math.ceil(this.filteredData.length / this.pageSize);
  }
}
