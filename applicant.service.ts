//src/app/services/applicant.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApplicantService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // Save or update - adapt endpoint path if your API differs
  saveApplicant(payload: any): Observable<any> {
    // POSSIBLE endpoints:
    // POST `${base}/applicant` or POST `${base}/applicant/save`
    return this.http.post(`${this.base}/applicant/save`, payload);
  }

  // Fetch all or by id
  fetchApplicants(id?: number): Observable<any> {
    if (id && id > 0) {
      return this.http.get(`${this.base}/applicant/${id}`);
    } else {
      return this.http.get(`${this.base}/applicant`);
    }
  }

  // Delete
  deleteApplicant(id: number): Observable<any> {
    return this.http.delete(`${this.base}/applicant/${id}`);
  }
}
