//src/app/applicant-form/applicant-form.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApplicantService } from '../services/applicant.service';

@Component({
  selector: 'app-applicant-form',
  templateUrl: './applicant-form.component.html',
  styleUrls: ['./applicant-form.component.css']
})
export class ApplicantFormComponent implements OnInit {
  appForm: FormGroup;
  applicants: any[] = [];
  editingId = 0;

  constructor(private fb: FormBuilder, private svc: ApplicantService) {}

  ngOnInit(): void {
    this.appForm = this.fb.group({
      appId: [0],
      appNo: ['', [Validators.required, Validators.maxLength(10)]],
      appDate: [new Date().toISOString().substring(0,10), Validators.required],
      appName: ['', Validators.required],
      appPosition: ['', Validators.required],
      appDob: ['', Validators.required],
      appAge: [{ value: 0, disabled: true }, Validators.required],
      appGender: ['', Validators.required],
      appMobile: ['', [Validators.pattern('^[0-9]{7,15}$')]],
      appEmail: ['', [Validators.email]],
      appReason: [''],
      appNoyears: [0],
      appCurrentEmployer: [''],
      appNp: [{ value: 0, disabled: true }]
    });

    // When DOB changes -> auto compute age
    this.appForm.get('appDob').valueChanges.subscribe(val => {
      if (val) {
        const age = this.calculateAge(val);
        this.appForm.get('appAge').setValue(age);
      } else {
        this.appForm.get('appAge').setValue(0);
      }
    });

    // Enable/disable notice period depending on current employer
    this.appForm.get('appCurrentEmployer').valueChanges.subscribe(val => {
      const np = this.appForm.get('appNp');
      if (val && val.toString().trim() !== '') {
        np.enable();
      } else {
        np.disable();
        np.setValue(0);
      }
    });

    this.loadAll();
  }

  calculateAge(dobValue: string | Date): number {
    const dob = new Date(dobValue);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  }

  // Map form (camelCase) to lowercase properties required by API
  private mapToApi(raw: any) {
    // raw = this.appForm.getRawValue() to include disabled controls
    return {
      app_id: raw.appId || 0,
      app_no: (raw.appNo || '').trim(),
      app_date: raw.appDate ? new Date(raw.appDate).toISOString() : null,
      app_name: raw.appName,
      app_position: raw.appPosition,
      app_dob: raw.appDob ? new Date(raw.appDob).toISOString() : null,
      app_age: raw.appAge || 0,
      app_gender: raw.appGender,
      app_mobile: raw.appMobile,
      app_email: raw.appEmail,
      app_reason: raw.appReason,
      app_noyears: raw.appNoyears,
      app_currentemployer: raw.appCurrentEmployer,
      app_np: raw.appNp
    };
  }

  save() {
    if (this.appForm.invalid) {
      this.appForm.markAllAsTouched();
      return;
    }

    const raw = this.appForm.getRawValue();
    const payload = this.mapToApi(raw);

    // Call service - ensure backend expects this endpoint and lowercase props
    this.svc.saveApplicant(payload).subscribe(
      (res: any) => {
        console.log('Saved', res);
        this.resetForm();
        this.loadAll();
      },
      err => {
        console.error('Save failed', err);
      }
    );
  }

  edit(app: any) {
    // app is expected to contain lowercase fields from API
    this.appForm.patchValue({
      appId: app.app_id,
      appNo: app.app_no,
      appDate: app.app_date ? app.app_date.substring(0,10) : '',
      appName: app.app_name,
      appPosition: app.app_position,
      appDob: app.app_dob ? app.app_dob.substring(0,10) : '',
      appAge: app.app_age,
      appGender: app.app_gender,
      appMobile: app.app_mobile,
      appEmail: app.app_email,
      appReason: app.app_reason,
      appNoyears: app.app_noyears,
      appCurrentEmployer: app.app_currentemployer,
      appNp: app.app_np
    });

    // if current employer exists, enable NP control
    if (app.app_currentemployer && app.app_currentemployer.trim() !== '') {
      this.appForm.get('appNp').enable();
    } else {
      this.appForm.get('appNp').disable();
    }
  }

  delete(appId: number) {
    if (!confirm('Delete this applicant?')) return;
    this.svc.deleteApplicant(appId).subscribe(() => this.loadAll());
  }

  loadAll() {
    this.svc.fetchApplicants().subscribe((data: any) => {
      // assume backend returns array with lowercase props
      this.applicants = Array.isArray(data) ? data : data.result || [];
    }, err => console.error(err));
  }

  resetForm() {
    this.appForm.reset();
    // default values after reset
    this.appForm.patchValue({
      appId: 0,
      appDate: new Date().toISOString().substring(0,10),
      appNoyears: 0,
      appAge: 0
    });
    this.appForm.get('appAge').disable();
    this.appForm.get('appNp').disable();
  }
}
