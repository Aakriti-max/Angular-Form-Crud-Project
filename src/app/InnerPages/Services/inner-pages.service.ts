import { Injectable } from '@angular/core';
import axios from 'axios';
import { Observable, catchError, map, throwError } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class InnerPagesService {
  private apiUrl = environment.apiUrl;
  constructor(private http: HttpClient) { }
 CreateZoneData(data: any): Observable<any> {
  const apiUrl = `${environment.apiUrl}/area/zone`;
  return this.http.post<any>(apiUrl, data).pipe(
    map(response => ({
      success: true,
      message: response.data?.message || 'Submitted successfully.',
    })),
    catchError(this.handleError)
  );
}
updateZone(id: number, payload: { zone_name: string; zone_code: string }): Observable<any> {
  return this.http.put<any>(this.getURL(`/area/zone/${id}`, false), payload).pipe(
    map(response => response.data),
    catchError(this.handleError)
  );
}
  getURL(endpoint: any, thirdPartyUrl: Boolean) {
    if (thirdPartyUrl) {
      return endpoint;
    } else {
      return `${this.apiUrl}${endpoint}`;
    }
  }
  private handleError(error: HttpErrorResponse) {
    console.error('HTTP Error:', error);
    return throwError(() => error);
  }

  getUserDetails(userid: string): Observable<any> {
    return this.http.get<any>(this.getURL(`/user/details?userid=${userid}`, false)).pipe(
      map((response: any) => response.data || response),
      catchError(this.handleError)
    );
  }
  getAllsubmissions(): Observable<any> {
    return this.http.get<any>(this.getURL('/superadmin/submissions', false)).pipe(
      map(response => {
        const list = response?.data[0].attributes.data;
        if (list) {
          return list;
        }
        console.warn('Unexpected district response format:', response?.data);
        return [];
      }),
      catchError(this.handleError)
    );
  }
  getCoordinatorData(): Observable<any[]> {
    return this.http.get<any>(this.getURL('/coordinator', false)).pipe(
      map(resData => {
        if (resData.success && Array.isArray(resData.data)) {
          return resData.data;
        } else {
          throw new Error('Unexpected response structure from /coordinator');
        }
      }),
      catchError(this.handleError)
    );
  }

 

  deleteHalka(id: number): Observable<any> {
    return this.http.delete<any>(this.getURL(`/area/halka/${id}`, false)).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  deleteVillage(id: number): Observable<any> {
    return this.http.delete<any>(this.getURL(`/area/village/${id}`, false)).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }
  deleteZone(id: number): Observable<any> {
  return this.http.delete<any>(this.getURL(`/area/zone/${id}`, false)).pipe(
    map(response => response.data),
    catchError(this.handleError)
  );
}
deleteDistrict(id: number): Observable<any> {
  return this.http.delete<any>(this.getURL(`/area/district/${id}`, false)).pipe(
    map(response => response.data),
    catchError(this.handleError)
  );
}

  getRoles(): Observable<any> {
    return this.http.get<any>(this.getURL(`/role`, false)).pipe(
      map((response: any) => response.data),
      catchError(this.handleError)
    );
  }

  getTotalResponseData(userid: string, labeltype: string): Observable<any> {
    return this.http.get<any>(this.getURL(`/totalResponseController?userid=${userid}&labeltype=${labeltype}`, false)).pipe(
      map(response => {
        const data = response?.data[0]?.attributes;
        return data
      }),
      catchError(this.handleError)
    );
  }

  getStatCardData(userid: string): Observable<any> {
    return this.http.get<any>(this.getURL(`/statcards?userid=${userid}`, false)).pipe(
      map(response => {
        const statCardData = response?.data?.[0]?.attributes;
        return statCardData;
      }),
      catchError(this.handleError)
    );
  }

  getSubmissionsData(): Observable<any> {
    return this.http.get<any>(this.getURL('/superadmin/submissions', false)).pipe(
      map(response => {
        const data = response
        if (!data) throw new Error('Invalid submissions response structure');
        return data;
      }),
      catchError(this.handleError)
    );
  }

  gettotalsData(): Observable<any> {
    return this.http.get<any>(this.getURL('/superadmin/totals', false)).pipe(
      map(response => {
        const data = response
        if (!data) throw new Error('Invalid submissions response structure');
        return data;
      }),
      catchError(this.handleError)
    );
  }
  getCategoryData(endpoint: string): Observable<{ name: string; code: string }[]> {
    const url = this.getURL(endpoint, false);

    return this.http.get<any>(url).pipe(
      map(response => {
        if (response?.data?.[0]?.attributes?.data) {
          const items = response.data[0].attributes.data;

          // Determine property names based on endpoint
          let nameKey = '';
          let codeKey = '';

          if (endpoint.includes('zone')) {
            nameKey = 'zone_name';
            codeKey = 'zone_code';
          } else if (endpoint.includes('district')) {
            nameKey = 'district_name';
            codeKey = 'district_code';
          } else if (endpoint.includes('halka')) {
            nameKey = 'halka_name';
            codeKey = 'halka_code';
          } else if (endpoint.includes('village')) {
            nameKey = 'village_name';
            codeKey = 'village_code';
          }

          return items.map((item: any) => ({
            name: item[nameKey],
            code: item[codeKey]
          }));
        }

        throw new Error('Unexpected API response structure');
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('Error fetching category data:', error);
        return throwError(() => error);
      })
    );
  }


  fetchUserList(): Observable<any> {
    const apiUrl = `${environment.apiUrl}/user/list`;
    return this.http.get<any>(apiUrl).pipe(
      catchError((error) => {
        console.error('Error in fetchUserList:', error);
        return throwError(() => error);
      })
    );
  }

  YouthQuestionsLIst(): Observable<any> {
    const apiUrl = `${environment.apiUrl}/youthquestions/list`;
    return this.http.get<any>(apiUrl).pipe(
      catchError((error) => {
        console.error('Error in fetchUserList:', error);
        return throwError(() => error);
      })
    );
  }
  createUser(data: any): Observable<any> {
    const apiUrl = `${environment.apiUrl}/user`;
    return this.http.post<any>(apiUrl, data).pipe(
      map(response => ({
        success: true,
        message: response.data?.message || 'Submitted successfully.',
      })),
      catchError(this.handleError)
    );
  }
  updateUser(payload: any): Observable<any> {
    return this.http.put<any>(this.getURL(`/user`, false), payload).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }
  updatePassword(payload: any): Observable<any> {
    return this.http.put<any>(this.getURL(`/user/change-password`, false), payload).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  checkPhoneExist(payload: { phone: string }) {
    return this.http.post<any>(this.getURL(`/youthcombinedanswers/check-phone`, false), payload).pipe(
      map(response => response),
      catchError(this.handleError)
    );
  }
  submitAnswer(payload: any) {
    return this.http.post<any>(this.getURL(`/youthcombinedanswers/submit`, false), payload).pipe(
      map(response => response),
      catchError(this.handleError)
    );
  }

  getListingData(): Observable<any[]> {
    return this.http.get<any>(this.getURL('/listing/listing-response', false)).pipe(
      map((response: any) => {
        // if backend wraps data inside `data`
        if (response && response.data) {
          return response.data;
        }
        return response; 
      }),
      catchError((error) => {
        console.error('Error in getListingData:', error);
        return throwError(() => error);
      })
    );
  }
getCustomHalkaList(): Observable<any[]> {
  return this.http.get<any>(this.getURL('/area/halka/list', false)).pipe(
    map(response => response.data || []),
    catchError(this.handleError)
  );
}

getCustomVillageList(): Observable<any[]> {
  return this.http.get<any>(this.getURL('/area/village/list', false)).pipe(
    map(response => response.data || []),
    catchError(this.handleError)
  );
}

getCustomZoneList(): Observable<any[]> {
  return this.http.get<any>(this.getURL('/area/zone/list', false)).pipe(
    map(response => response.data || []),
    catchError(this.handleError)
  );
}

getCustomDistrictList(): Observable<any[]> {
  return this.http.get<any>(this.getURL('/area/district/list', false)).pipe(
    map(response => response.data || []),
    catchError(this.handleError)
  );
}
//---------------------------------------------------------------------------------------------

  getHalkaList(): Observable<any[]> {
    return this.http.get<any>(this.getURL('/superadmin/halka', false)).pipe(
      map(response => {
        const list = response?.data[0].attributes.data;
        return list;
      }),
      catchError(this.handleError)
    );
  }

  getVillageList(): Observable<any> {
    return this.http.get<any>(this.getURL('/superadmin/village', false)).pipe(
      map(response => {
        return response?.data[0].attributes.data;
      }),
      catchError(this.handleError)
    );
  }

  getDistrictList(): Observable<any[]> {
    return this.http.get<any>(this.getURL('/superadmin/district', false)).pipe(
      map(response => {
        return response?.data[0].attributes.data;
      }),
      catchError(this.handleError)
    );
  }

  getzoneList(): Observable<any[]> {
    return this.http.get<any>(this.getURL('/superadmin/zone', false)).pipe(
      map(response => {
        const list = response?.data[0].attributes.data;
        if (list) {
          return list;
        }
        console.warn('Unexpected district response format:', response?.data);
        return [];
      }),
      catchError(this.handleError)
    );
  }
  
  updateHalka(id: number, payload: { district_id: number; halka_name: string; halka_code: string }): Observable<any> {
    return this.http.put<any>(this.getURL(`/area/halka/${id}`, false), payload).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

  updateVillage(id: number, payload: { halka_id: number; village_name: string; village_code: string }): Observable<any> {
    return this.http.put<any>(this.getURL(`/area/village/${id}`, false), payload).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }

updateDistrict(id: number, payload: { zone_id: number; district_name: string; district_code: string }): Observable<any> {
  return this.http.put<any>(this.getURL(`/area/district/${id}`, false), payload).pipe(
    map(response => response.data),
    catchError(this.handleError)
  );
}
  CreateVillageData(data: any): Observable<any> {
    const apiUrl = `${environment.apiUrl}/area/village`;
    return this.http.post<any>(apiUrl, data).pipe(
      map(response => ({
        success: true,
        message: response.data?.message || 'Submitted successfully.',
      })),
      catchError(this.handleError)
    );
  }
CreateHalkaData(data: any): Observable<any> {
  const apiUrl = `${environment.apiUrl}/area/halka`;
  return this.http.post<any>(apiUrl, data).pipe(
    map(response => ({
      success: true,
      message: response.data?.message || 'Submitted successfully.',
    })),
    catchError(this.handleError)
  );
}
 CreateDistrictData(data: any): Observable<any> {
    const apiUrl = `${environment.apiUrl}/area/district`;
    return this.http.post<any>(apiUrl, data).pipe(
      map(response => ({
        success: true,
        message: response.data?.message || 'Submitted successfully.',
      })),
      catchError(this.handleError)
    );
  }

}
