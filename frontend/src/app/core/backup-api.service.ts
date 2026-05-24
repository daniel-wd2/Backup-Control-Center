import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BackupJob, BackupLog, BackupRun, BackupStatus, DashboardSummary } from './models';

type BackupJobPayload = Pick<
  BackupJob,
  'name' | 'description' | 'sourcePath' | 'destinationPath' | 'enabled'
>;

@Injectable({
  providedIn: 'root',
})
export class BackupApiService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = '/backend-api';

  getSummary() {
    return this.http.get<DashboardSummary>(`${this.apiBaseUrl}/backup-stats/summary`);
  }

  getJobs() {
    return this.http.get<BackupJob[]>(`${this.apiBaseUrl}/backup-jobs`);
  }

  createJob(payload: BackupJobPayload) {
    return this.http.post<BackupJob>(`${this.apiBaseUrl}/backup-jobs`, payload);
  }

  updateJob(id: number, payload: Partial<BackupJobPayload>) {
    return this.http.patch<BackupJob>(`${this.apiBaseUrl}/backup-jobs/${id}`, payload);
  }

  deleteJob(id: number) {
    return this.http.delete<{ message: string }>(`${this.apiBaseUrl}/backup-jobs/${id}`);
  }

  runJob(id: number) {
    return this.http.post<BackupRun>(`${this.apiBaseUrl}/backup-jobs/${id}/run`, {});
  }

  getRuns(filters?: { status?: BackupStatus | 'ALL' }) {
    let params = new HttpParams();
    if (filters?.status && filters.status !== 'ALL') {
      params = params.set('status', filters.status);
    }

    return this.http.get<BackupRun[]>(`${this.apiBaseUrl}/backup-runs`, { params });
  }

  getRun(id: number) {
    return this.http.get<BackupRun>(`${this.apiBaseUrl}/backup-runs/${id}`);
  }

  getRunLogs(id: number) {
    return this.http.get<BackupLog[]>(`${this.apiBaseUrl}/backup-runs/${id}/logs`);
  }

  verifyRun(id: number) {
    return this.http.post<BackupRun>(`${this.apiBaseUrl}/backup-runs/${id}/verify`, {});
  }

  getRunDownloadUrl(id: number) {
    return `${this.apiBaseUrl}/backup-runs/${id}/download`;
  }
}
