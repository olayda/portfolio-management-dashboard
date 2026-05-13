import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { Role } from './role.enum';
import { MsalService } from '@azure/msal-angular';

export const roleGuard = (allowedRoles: Role[]): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const msal = inject(MsalService);

  const userId = auth.currentUserId();
  const hasMsalAccount = msal.instance.getAllAccounts().length > 0;

  if (!userId && !hasMsalAccount) {
    return router.createUrlTree(['/login']);
  }

  if (!userId && hasMsalAccount) {
    return true;
  }

  if (allowedRoles.includes(auth.currentRoleId()!)) {
    return true;
  }

  return router.createUrlTree(['/dashboard']);
};