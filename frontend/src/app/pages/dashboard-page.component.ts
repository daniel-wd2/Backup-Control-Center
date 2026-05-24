import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BackupApiService } from '../core/backup-api.service';
import { DashboardSummary } from '../core/models';
import { formatBytes, statusClass, statusLabel } from '../core/ui-utils';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './dashboard-page.component.html',
})
export class DashboardPageComponent implements OnInit {
  private readonly api = inject(BackupApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  summary: DashboardSummary | null = null;
  loading = true;
  refreshing = false;
  feedback = '';
  feedbackType: 'success' | 'error' | '' = '';

  readonly formatBytes = formatBytes;
  readonly statusLabel = statusLabel;
  readonly statusClass = statusClass;

  ngOnInit() {
    this.loadSummary({ initial: true });
  }

  loadSummary(options?: { initial?: boolean }) {
    const initial = options?.initial ?? false;
    this.loading = initial && !this.summary;
    this.refreshing = !initial;
    this.feedback = '';
    this.feedbackType = '';

    this.api
      .getSummary()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (summary) => {
          this.summary = summary;
          this.loading = false;
          this.refreshing = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
          this.refreshing = false;
          this.feedback = 'No se pudo cargar el resumen del dashboard.';
          this.feedbackType = 'error';
          this.cdr.detectChanges();
        },
      });
  }
}
