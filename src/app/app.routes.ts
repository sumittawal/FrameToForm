import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Invoice processing',
    loadComponent: () => import('./invoice-dashboard/invoice-dashboard').then((m) => m.InvoiceDashboard),
  },
];
