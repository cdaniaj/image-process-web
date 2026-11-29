import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { AnalysisComponent } from './analysis.component';
import { PatientService } from '../../core/services/patient.service';

describe('AnalysisComponent API test flow', () => {
  it('shows the literal success response after clicking Testar API', () => {
    TestBed.configureTestingModule({
      imports: [AnalysisComponent],
      providers: [{
        provide: PatientService,
        useValue: {
          testApi: () => of('primeira feature feita por bmad'),
        },
      }],
    });

    const fixture = TestBed.createComponent(AnalysisComponent);
    fixture.detectChanges();

    const button = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button')
    ).find((candidate) => candidate.textContent?.includes('Testar API')) as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent)
      .toContain('primeira feature feita por bmad');
  });

  it('shows no dedicated error feedback when the call fails', () => {
    TestBed.configureTestingModule({
      imports: [AnalysisComponent],
      providers: [{
        provide: PatientService,
        useValue: {
          testApi: () => throwError(() => new Error('unavailable')),
        },
      }],
    });

    const fixture = TestBed.createComponent(AnalysisComponent);
    fixture.detectChanges();

    const button = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button')
    ).find((candidate) => candidate.textContent?.includes('Testar API')) as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent)
      .not.toContain('unavailable');
  });
});
