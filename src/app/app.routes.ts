import { Routes } from '@angular/router';
import { roleGuard } from './core/auth/role.guard';
import { Role } from './core/auth/role.enum';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'portfolio',
    canActivate: [roleGuard([Role.Client, Role.PortfolioManager])],
    loadComponent: () =>
      import('./features/portfolio/portfolio')
        .then(m => m.PortfolioComponent)
  },
  {
    path: 'trade',
    canActivate: [roleGuard([Role.PortfolioManager])],
    loadComponent: () =>
      import('./features/trade/trade')
        .then(m => m.TradeComponent)
  },
  {
    path: 'dashboard',
    canActivate: [roleGuard([Role.Client, Role.PortfolioManager])],
    loadComponent: () =>
      import('./features/dashboard/dashboard')
        .then(m => m.DashboardComponent)
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];