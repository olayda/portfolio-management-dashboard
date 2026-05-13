import { Injectable, signal, computed, inject } from '@angular/core';
import { Role } from './role.enum';
import { Router } from '@angular/router';
import { MsalService } from '@azure/msal-angular';

interface User {
    email: string;
    password: string;
    userId: number;
    roleId: Role;
    managedClientIds?: number[];
}

//// Backend reads the token, knows who you are, returns only your data
//GET /api/clients          → returns only clients managed by the logged-in manager
//GET /api/portfolios       → returns only portfolios the user is authorised to see
//GET /api/portfolios/mine  → for a client, returns only their own portfolio
//pass an auth token with every request and let the server return only the data the user is authorised to see. The frontend would then have no filtering logic at al

const FAKE_USERS: User[] = [
    { userId: 1, email: 'alice@portfolio.com', password: '123', roleId: Role.Client },
    { userId: 2, email: 'bob@portfolio.com', password: '456', roleId: Role.PortfolioManager, managedClientIds: [1] },
    { userId: 3, email: 'emma@portfolio.com', password: '789', roleId: Role.PortfolioManager, managedClientIds: [2, 3] },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
    private _currentUser = signal<User | null>(null);

    private msal = inject(MsalService);
    private router = inject(Router);

    readonly isLoggedIn = computed(() => this._currentUser() !== null || !!this.msal.instance.getActiveAccount());
    readonly currentUserId = computed(() => this._currentUser()?.userId ?? null);
    readonly currentRoleId = computed(() => this._currentUser()?.roleId ?? null);
    readonly isClient = computed(() => this._currentUser()?.roleId === Role.Client);
    readonly isPortfolioManager = computed(() => this._currentUser()?.roleId === Role.PortfolioManager);
    readonly managedClientIds = computed(() => this._currentUser()?.managedClientIds ?? null);

    loginWithEmail(email: string, password: string): boolean {
        const match = FAKE_USERS.find(
            u => u.email === email && u.password === password
        );

        if (match) {
            this._currentUser.set(match);
            return true;
        }

        return false;
    }

    logout(): void {
        this._currentUser.set(null);

        if (this.msal.instance.getActiveAccount()) {
            this.msal.logoutRedirect({
                account: this.msal.instance.getActiveAccount(),
                postLogoutRedirectUri: '/login'
            });
        } else {
            this.router.navigate(['/login']);
        }
    }

    initFromMsal() {
        const account =
            this.msal.instance.getActiveAccount() ||
            this.msal.instance.getAllAccounts()[0];
       
        if (!account) return;

        const roles = account.idTokenClaims?.roles as string[] || [];

        let roleId: Role;


        roleId = roles.includes(Role.PortfolioManager) ? Role.PortfolioManager : Role.Client;


        this._currentUser.set({
            email: account.username,
            password: '',
            userId: 2, // temp
            roleId
        });
    }

   loginWithAzure() {
    const activeAccount = this.msal.instance.getActiveAccount();

    // already logged in → just go to dashboard
    if (activeAccount) {
        this.router.navigate(['/dashboard']);
        return;
    }

    this.msal.loginRedirect();
    }

}

