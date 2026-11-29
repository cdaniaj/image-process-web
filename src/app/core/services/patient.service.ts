import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, delay, tap } from 'rxjs/operators';
import { ApiService } from './api.service';
import {
  PatientDiagnosticModel,
  AnalysisResponse,
  ConfirmSampleResponse,
  TrainModelResponse,
  AssistantResponse,
  AudioAnalysisResponse,
  VideoAnalysisResponse,
  AlertRecord,
  AlertStatusUpdate,
  PrescriptionCompareRequest,
  PrescriptionCompareResponse,
} from './models/patient.model';
import { ErrorHandler } from './error.handler';
import { patient_data } from '../mocks/patient_data';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private baseEndpoint = 'http://localhost:8000';

  constructor(private api: ApiService, private http: HttpClient) {
    // If ApiService exposes baseUrl, keep baseEndpoint empty; otherwise can set here
  }

  testApi(): Observable<string> {
    return this.http.get(`${this.baseEndpoint}/test-bmad`, { responseType: 'text' });
  }

  analyzeImage(file: File, patientName: string, patientId: string): Observable<AnalysisResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('patient_name', patientName);
    formData.append('patient_id', patientId);

      return this.http.post<AnalysisResponse>(`${this.baseEndpoint}/analyze`, formData);
  }

  analyzeAudio(
    file: File,
    patientId: string,
    isSynthetic = false
  ): Observable<AudioAnalysisResponse> {
    const formData = new FormData();
    formData.append('patient_id', patientId);
    formData.append('audio_file', file, file.name);
    formData.append('is_synthetic', String(isSynthetic));

    return this.http.post<AudioAnalysisResponse>(
      `${this.baseEndpoint}/audio/analyze`,
      formData
    ).pipe(
      catchError((err) => {
        const apiError = ErrorHandler.handle(err);
        console.error('[PatientService] audio analysis error:', apiError);
        return throwError(() => apiError);
      })
    );
  }

  analyzeVideo(
    file: File,
    patientId: string,
    isSynthetic = false
  ): Observable<VideoAnalysisResponse> {
    const formData = new FormData();
    formData.append('patient_id', patientId);
    formData.append('file', file, file.name);
    formData.append('is_synthetic', String(isSynthetic));

    return this.http
      .post<VideoAnalysisResponse>(`${this.baseEndpoint}/video/analyze`, formData)
      .pipe(
        catchError((err) => {
          const apiError = ErrorHandler.handle(err);
          console.error('[PatientService] video analysis error:', apiError);
          return throwError(() => apiError);
        })
      );
  }

  comparePrescriptions(
      payload: PrescriptionCompareRequest
  ): Observable<PrescriptionCompareResponse> {
      return this.http
        .post<PrescriptionCompareResponse>(
          `${this.baseEndpoint}/prescriptions/compare`,
          payload
        )
        .pipe(
          catchError((err) => {
            const apiError = ErrorHandler.handle(err);
            console.error('[PatientService] prescription comparison error:', apiError);
            return throwError(() => apiError);
          })
        );
  }

  getActiveAlerts(patientId: string): Observable<AlertRecord[]> {
    return this.http
      .get<AlertRecord[]>(`${this.baseEndpoint}/alerts/active`, {
        params: { patient_id: patientId },
      })
      .pipe(
        catchError((err) => {
          const apiError = ErrorHandler.handle(err);
          console.error('[PatientService] active alerts error:', apiError);
          return throwError(() => apiError);
        })
      );
  }

  updateAlertStatus(alertId: string, status: AlertStatusUpdate): Observable<AlertRecord> {
    return this.http
      .patch<AlertRecord>(
        `${this.baseEndpoint}/alerts/${encodeURIComponent(alertId)}/status`,
        { status }
      )
      .pipe(
        catchError((err) => {
          const apiError = ErrorHandler.handle(err);
          console.error('[PatientService] alert status update error:', apiError);
          return throwError(() => apiError);
        })
      );
  }

    /**
     * Returns a mocked AnalysisResponse observable for local testing.
     */
    analyzeImageMock(file: File, patientName: string, patientId: string): Observable<AnalysisResponse> {
      const mockValue = patient_data(patientName, patientId, file);

      // simulate network latency
      return of(mockValue).pipe(delay(800));
    }

  confirmSample(patientData: PatientDiagnosticModel): Observable<ConfirmSampleResponse> {
    return this.http.post<ConfirmSampleResponse>(`${this.baseEndpoint}/confirm`, patientData).pipe(
      tap((res) => console.log('[PatientService] confirmSample', res)),
      catchError((err) => {
        const apiError = ErrorHandler.handle(err);
        console.error('[PatientService] confirmSample error:', apiError);
        return throwError(() => apiError);
      })
    );
  }

  trainModel(): Observable<TrainModelResponse> {
    return this.http.post<TrainModelResponse>(`${this.baseEndpoint}/model`, {}).pipe(
      tap((res) => console.log('[PatientService] trainModel', res)),
      catchError((err) => {
        const apiError = ErrorHandler.handle(err);
        console.error('[PatientService] trainModel error:', apiError);
        return throwError(() => apiError);
      })
    );
  }

  chatWithAssistant(
    patientId: string,
    query: string,
    sessionId: string
  ): Observable<AssistantResponse> {
    return this.http.post<AssistantResponse>(
      `${this.baseEndpoint}/assistant/chat`,
      {
        patient_id: patientId,
        query,
        session_id: sessionId,
      }
    ).pipe(
      tap((res) => console.log('[PatientService] assistant chat', res)),
      catchError((err) => {
        const apiError = ErrorHandler.handle(err);
        console.error('[PatientService] assistant chat error:', apiError);
        return throwError(() => apiError);
      })
    );
  }

  generateReports(): Observable<{ status: string }> {
    return this.api.post<{ status: string }>('/reports', {}).pipe(
      tap((res) => console.log('[PatientService] generateReports', res)),
      catchError((err) => {
        const apiError = ErrorHandler.handle(err);
        console.error('[PatientService] generateReports error:', apiError);
        return throwError(() => apiError);
      })
    );
  }

  /**
   * Solicita ao backend uma explicação gerada por LLM para o diagnóstico
   */
  // LLM explanation is returned inside the analyze response; no separate endpoint required.
}
