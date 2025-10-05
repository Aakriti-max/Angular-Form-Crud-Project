export interface TotalsResponse {
    data: {
      id: string;
      type: string;
      attributes: {
        total_zones: number;
        total_districts: number;
        total_halkas: number;
        total_villages: number;
        total_submissions: number;
      };
    }[];
  }
  
 export interface SubmissionBreakdown {
    level: string;
    zone?: string;
    district?: string;
    halka?: string;
    village?: string;
    total_submissions: number;
  }
  
  
 export interface SubmissionsResponse {
    data: {
      id: string;
      type: string;
      attributes: SubmissionBreakdown[];
    }[];
  }