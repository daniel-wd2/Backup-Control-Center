import { Routes } from '@angular/router';
import { DashboardPageComponent } from './pages/dashboard-page.component';
import { JobsPageComponent } from './pages/jobs-page.component';
import { RunDetailPageComponent } from './pages/run-detail-page.component';
import { RunsPageComponent } from './pages/runs-page.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardPageComponent,
    title: 'Dashboard | Backup Control Center',
  },
  {
    path: 'jobs',
    component: JobsPageComponent,
    title: 'Tareas | Backup Control Center',
  },
  {
    path: 'runs',
    component: RunsPageComponent,
    title: 'Historial | Backup Control Center',
  },
  {
    path: 'runs/:id',
    component: RunDetailPageComponent,
    title: 'Detalle de ejecucion | Backup Control Center',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
