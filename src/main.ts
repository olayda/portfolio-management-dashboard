import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app';
import { msalInstance } from './app/core/auth/auth-config';

msalInstance.initialize().then(() => {
  bootstrapApplication(AppComponent, appConfig)
    .catch(err => console.error(err));
});
