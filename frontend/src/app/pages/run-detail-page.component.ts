import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BackupApiService } from '../core/backup-api.service';
import { BackupLog, BackupRun } from '../core/models';
import { formatBytes, statusClass, statusLabel } from '../core/ui-utils';

@Component({
  selector: 'app-run-detail-page',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './run-detail-page.component.html',
})
export class RunDetailPageComponent implements OnInit {
  private readonly api = inject(BackupApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  run: BackupRun | null = null;
  logs: BackupLog[] = [];
  loading = true;
  feedback = '';

  readonly formatBytes = formatBytes;
  readonly statusClass = statusClass;
  readonly statusLabel = statusLabel;

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.load(id);
  }

  load(id: number) {
    this.loading = true;
    forkJoin({
      run: this.api.getRun(id),
      logs: this.api.getRunLogs(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ run, logs }) => {
          this.run = run;
          this.logs = logs;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.feedback = 'No se pudo cargar el detalle de la ejecucion.';
          this.loading = false;
          this.cdr.detectChanges();
        },
      });
  }
}
