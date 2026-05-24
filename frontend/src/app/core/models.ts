export type BackupStatus =
  | 'PENDIENTE'
  | 'EN_EJECUCION'
  | 'COMPLETADO'
  | 'COMPLETADO_CON_ADVERTENCIAS'
  | 'FALLIDO'
  | 'CANCELADO'
  | 'VERIFICADO'
  | 'NO_ENCONTRADO';

export interface BackupJob {
  id: number;
  name: string;
  description?: string | null;
  sourcePath: string;
  destinationPath: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
  lastRun?: BackupRun | null;
  totalRuns?: number;
  runs?: BackupRun[];
}

export interface BackupRun {
  id: number;
  backupJobId: number;
  status: BackupStatus;
  fileName?: string | null;
  filePath?: string | null;
  sizeBytes?: number | null;
  startedAt?: string | null;
  finishedAt?: string | null;
  durationSeconds?: number | null;
  errorMessage?: string | null;
  checksum?: string | null;
  createdAt: string;
  backupJob?: BackupJob;
  logs?: BackupLog[];
}

export interface BackupLog {
  id: number;
  backupRunId: number;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
  createdAt: string;
}

export interface DashboardSummary {
  totalJobs: number;
  activeJobs: number;
  totalRuns: number;
  completedRuns: number;
  failedRuns: number;
  runningRuns: number;
  latestRun: BackupRun | null;
  totalSizeBytes: number;
  recentRuns: BackupRun[];
}
