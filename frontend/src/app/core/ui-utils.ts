import { BackupStatus } from './models';

export function formatBytes(sizeBytes?: number | null) {
  if (!sizeBytes) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  let value = sizeBytes;
  let unit = 0;

  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }

  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}

export function statusLabel(status: BackupStatus) {
  const labels: Record<BackupStatus, string> = {
    PENDIENTE: 'Pendiente',
    EN_EJECUCION: 'En ejecucion',
    COMPLETADO: 'Completado',
    COMPLETADO_CON_ADVERTENCIAS: 'Completado con advertencias',
    FALLIDO: 'Fallido',
    CANCELADO: 'Cancelado',
    VERIFICADO: 'Verificado',
    NO_ENCONTRADO: 'No encontrado',
  };

  return labels[status];
}

export function statusClass(status: BackupStatus) {
  if (status === 'COMPLETADO') {
    return 'status-completed';
  }

  if (status === 'VERIFICADO') {
    return 'status-verified';
  }

  if (status === 'EN_EJECUCION') {
    return 'status-running';
  }

  if (status === 'PENDIENTE') {
    return 'status-pending';
  }

  if (status === 'COMPLETADO_CON_ADVERTENCIAS') {
    return 'status-warning';
  }

  if (status === 'CANCELADO') {
    return 'status-cancelled';
  }

  if (status === 'NO_ENCONTRADO') {
    return 'status-missing';
  }

  return 'status-failed';
}
