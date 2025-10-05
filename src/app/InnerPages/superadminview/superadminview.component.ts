import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // for ngModel in filter

import { environment } from '../../../environments/environment';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { NotificationsService } from '../../Shared/notifications.service';
import { InnerPagesService } from '../Services/inner-pages.service';
import { SubmissionBreakdown, SubmissionsResponse, TotalsResponse } from '../../Shared/Interface/shared.interface';



@Component({
  selector: 'app-superadminview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './superadminview.component.html',
  styleUrl: './superadminview.component.css'
})
export class SuperadminviewComponent implements OnInit {

  totals: {
    total_zones: number;
    total_districts: number;
    total_halkas: number;
    total_villages: number;
    total_submissions: number;
  } | null = null;

  submissions: SubmissionBreakdown[] = [];

  // Filtering and pagination
  selectedLevel: string = 'Zone';
  filteredSubmissions: SubmissionBreakdown[] = [];
  entriesPerPage: number = 20;
  currentPage: number = 1;
  totalPages: number = 1;

  constructor(
    private http: HttpClient,
    private authService: AuthServiceService,
    private notificationService: NotificationsService ,
    private innerPagesService:InnerPagesService
  ) {
    if (!authService.checkLogin()) {
            authService.logout();
        }
  }

  ngOnInit(): void {
    this.fetchTotals();
    this.fetchSubmissions();
  }

  

fetchTotals(): void {



  this.innerPagesService.gettotalsData().subscribe((response:any)=>{
    if (response?.data?.length > 0) {
          this.totals = response.data[0].attributes;
        } else {
          console.warn("No data returned in response.");
        }
  },(err) => {
    console.error("Error from API:", err);
  }
)
    
    
    // {
    // next: (response) => {
    //   console.log("Response:", response);
    //
    // },
   
  // });
}


  fetchSubmissions(): void {
  this.innerPagesService.getSubmissionsData().subscribe((response:any)=>{
  if (response.data.length > 0) {
        this.submissions = response.data[0].attributes;
        this.applyFilter();
      } else {
        console.warn("No submissions returned");
        this.submissions = [];
      }
  }, (error) => {
    console.error('Error fetching submissions:', error);
  })
}

  applyFilter(): void {
    this.filteredSubmissions = this.submissions.filter(
      sub => sub.level === this.selectedLevel
    );
    this.currentPage = 1;
    this.totalPages = Math.ceil(this.filteredSubmissions.length / this.entriesPerPage);
  }

  paginatedSubmissions(): SubmissionBreakdown[] {
    const start = (this.currentPage - 1) * this.entriesPerPage;
    return this.filteredSubmissions.slice(start, start + this.entriesPerPage);
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  goToPage(page: number): void {
    this.currentPage = page;
  }
}