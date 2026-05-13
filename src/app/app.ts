import { Component, inject, OnInit, signal } from '@angular/core';
import { LayoutComponent } from './core/layout/layout';
import { AuthService } from './core/auth/auth.service';
import { MsalService } from '@azure/msal-angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [LayoutComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})

export class AppComponent implements OnInit {
  
  private msal = inject(MsalService);
  private authService = inject(AuthService);
  private router = inject(Router);


  ngOnInit() {
  this.msal.instance.handleRedirectPromise().then((result) => {
    if (result?.account) {
      this.msal.instance.setActiveAccount(result.account);
    }

    this.authService.initFromMsal();

    const account = this.msal.instance.getActiveAccount();

    if (account) {
      this.router.navigate(['/dashboard']);
    }
  });
}
}