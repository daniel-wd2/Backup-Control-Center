import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BackupApiService } from '../core/backup-api.service';
import { BackupJob } from '../core/models';
import { statusClass, statusLabel } from '../core/ui-utils';

@Component({
  selector: 'app-jobs-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './jobs-page.component.html',
})
export class JobsPageComponent implements OnInit {
  private readonly api = inject(BackupApiService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  jobs: BackupJob[] = [];
  loading = true;
  refreshing = false;
  saving = false;
  editingJobId: number | null = null;
  feedback = '';
  feedbackType: 'success' | 'error' | '' = '';

  readonly statusLabel = statusLabel;
  readonly statusClass = statusClass;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', [Validators.maxLength(500)]],
    sourcePath: ['/app/test-data/documentos', Validators.required],
    destinationPath: ['/app/backups', Validators.required],
    enabled: [true, Validators.required],
  });

  ngOnInit() {
    this.loadJobs({ initial: true });
  }

  loadJobs(options?: { initial?: boolean }) {
    const initial = options?.initial ?? false;
    this.loading = initial && this.jobs.length === 0;
    this.refreshing = !initial;

    this.api
      .getJobs()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (jobs) => {
          this.jobs = jobs;
          this.loading = false;
          this.refreshing = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
          this.refreshing = false;
          this.feedback = 'No se pudieron cargar las tareas de backup.';
          this.feedbackType = 'error';
          this.cdr.detectChanges();
        },
      });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    const request$ = this.editingJobId
      ? this.api.updateJob(this.editingJobId, this.form.getRawValue())
      : this.api.createJob(this.form.getRawValue());

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.feedback = this.editingJobId
          ? 'Tarea actualizada correctamente.'
          : 'Tarea creada correctamente.';
        this.feedbackType = 'success';
        this.saving = false;
        this.cancelEdit();
        this.loadJobs({ initial: false });
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.saving = false;
        this.feedback =
          error?.error?.message ?? 'No se pudo guardar la tarea. Revisa las rutas permitidas.';
        this.feedbackType = 'error';
        this.cdr.detectChanges();
      },
    });
  }

  editJob(job: BackupJob) {
    this.editingJobId = job.id;
    this.form.patchValue({
      name: job.name,
      description: job.description ?? '',
      sourcePath: job.sourcePath,
      destinationPath: job.destinationPath,
      enabled: job.enabled,
    });
  }

  cancelEdit() {
    this.editingJobId = null;
    this.form.reset({
      name: '',
      description: '',
      sourcePath: '/app/test-data/documentos',
      destinationPath: '/app/backups',
      enabled: true,
    });
  }

  toggleEnabled(job: BackupJob) {
    this.api
      .updateJob(job.id, { enabled: !job.enabled })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.feedback = `La tarea "${job.name}" se ha ${job.enabled ? 'desactivado' : 'activado'}.`;
          this.feedbackType = 'success';
          this.loadJobs({ initial: false });
        },
        error: () => {
          this.feedback = 'No se pudo cambiar el estado de la tarea.';
          this.feedbackType = 'error';
          this.cdr.detectChanges();
        },
      });
  }

  runJob(job: BackupJob) {
    this.api
      .runJob(job.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (run) => {
          this.feedback = `La tarea "${job.name}" se ejecuto con estado ${statusLabel(run.status)}.`;
          this.feedbackType = run.status === 'FALLIDO' ? 'error' : 'success';
          this.loadJobs({ initial: false });
          this.cdr.detectChanges();
        },
        error: () => {
          this.feedback = 'No se pudo ejecutar el backup.';
          this.feedbackType = 'error';
          this.cdr.detectChanges();
        },
      });
  }

  deleteJob(job: BackupJob) {
    if (!confirm(`Se eliminara la tarea "${job.name}".`)) {
      return;
    }

    this.api
      .deleteJob(job.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.feedback = 'Tarea eliminada correctamente.';
          this.feedbackType = 'success';
          this.loadJobs({ initial: false });
        },
        error: () => {
          this.feedback = 'No se pudo eliminar la tarea.';
          this.feedbackType = 'error';
          this.cdr.detectChanges();
        },
      });
  }
}
