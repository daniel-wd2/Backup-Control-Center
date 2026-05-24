import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BackupApiService } from '../core/backup-api.service';
import { BackupRun, BackupStatus } from '../core/models';
import { formatBytes, statusClass, statusLabel } from '../core/ui-utils';

@Component({
  selector: 'app-runs-page',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, FormsModule],
  templateUrl: './runs-page.component.html',
})
export class RunsPageComponent implements OnInit {
  private readonly api = inject(BackupApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  runs: BackupRun[] = [];
  loading = true;
  selectedStatus: BackupStatus | 'ALL' = 'ALL';
  feedback = '';
  feedbackType: 'success' | 'error' | '' = '';

  readonly statuses: Array<BackupStatus | 'ALL'> = [
    'ALL',
    'PENDIENTE',
    'EN_EJECUCION',
    'COMPLETADO',
    'COMPLETADO_CON_ADVERTENCIAS',
    'FALLIDO',
    'VERIFICADO',
    'NO_ENCONTRADO',
  ];

  readonly formatBytes = formatBytes;
  readonly statusLabel = statusLabel;
  readonly statusClass = statusClass;

  ngOnInit() {
    this.loadRuns();
  }

  loadRuns() {
    this.loading = true;
    this.api
      .getRuns({ status: this.selectedStatus })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (runs) => {
          this.runs = runs;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
          this.feedback = 'No se pudo cargar el historial.';
          this.feedbackType = 'error';
          this.cdr.detectChanges();
        },
      });
  }

  verify(run: BackupRun) {
    this.api
      .verifyRun(run.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updatedRun) => {
          this.feedback = `Verificacion completada con estado ${statusLabel(updatedRun.status)}.`;
          this.feedbackType = updatedRun.status === 'VERIFICADO' ? 'success' : 'error';
          this.loadRuns();
          this.cdr.detectChanges();
        },
        error: () => {
          this.feedback = 'No se pudo verificar el backup.';
          this.feedbackType = 'error';
          this.cdr.detectChanges();
        },
      });
  }

  downloadUrl(runId: number) {
    return this.api.getRunDownloadUrl(runId);
  }
}
