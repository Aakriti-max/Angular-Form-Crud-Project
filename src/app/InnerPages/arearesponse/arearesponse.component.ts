import { Component, OnInit } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthServiceService } from '../../Auth/Services/auth-service.service';
import { InnerPagesService } from '../Services/inner-pages.service';

@Component({
  selector: 'app-arearesponse',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './arearesponse.component.html',
  styleUrls: ['./arearesponse.component.css']
})
export class AreaResponseComponent implements OnInit {
  userId: string = ""
  labeltype: string | null = null;
  labelid: string | null = null;
  totalResponseData: any[] = [];
  statCardRes: any | null = null;
  totalResponseCount: number = 0;
  userDetails: any
  constructor(
    private authService: AuthServiceService,
    private innerPages: InnerPagesService
  ) { }

  async ngOnInit(): Promise<void> {
    try {
      const user = this.authService.getUser();
      let User=user[0].attributes.data
      if (User && User.userid) {
        this.userId = User.userid;

        this.authService.getUserDetails(this.userId).subscribe((res: any) => {
          this.userDetails = res
          if (this.userDetails) {
            this.labeltype = this.userDetails.data.labeltype
            this.labelid = this.userDetails.data.labelid
            console.log(this.labelid, this.labeltype)

            if (this.userId && this.labeltype) {
              this.innerPages.getTotalResponseData(this.userId, this.labeltype).subscribe((res: any) => {
                this.totalResponseData = res.data;
                this.totalResponseCount = this.totalResponseData.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
              })
              this.innerPages.getStatCardData(this.userId).subscribe((res: any) => {
                console.log(res, "22222222222222222222")

                const statCardResArray = res.data;
                this.statCardRes = statCardResArray && statCardResArray.length ? statCardResArray[0] : null;
              })
            } else {
              console.warn("Missing userid or labeltype.");
            }
          } else {
            console.warn("User details not found.");
          }
        })
      } else {
        console.warn("User ID not found.");
      }
    } catch (error) {
      console.error("Error in ngOnInit:", error);
    }
  }
}
