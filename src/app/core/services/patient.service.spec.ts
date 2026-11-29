import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { PatientService } from './patient.service';
import { ApiService } from './api.service';

describe('PatientService', () => {
  let service: PatientService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PatientService,
        ApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(PatientService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('calls the local test endpoint and reads the response as text', () => {
    let response: string | undefined;

    service.testApi().subscribe((text) => {
      response = text;
    });

    const request = httpTesting.expectOne('http://localhost:8000/test-bmad');
    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('text');
    request.flush('primeira feature feita por bmad');

    expect(response).toBe('primeira feature feita por bmad');
  });
});
