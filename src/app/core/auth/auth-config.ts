import { PublicClientApplication } from '@azure/msal-browser';

export const msalInstance = new PublicClientApplication({
  auth: {
    clientId: 'c4d793de-7ec3-452b-a295-03b7f413383a',
    authority: 'https://login.microsoftonline.com/50d18a24-2b39-4a38-b161-d0ef9246cc10',
    redirectUri: 'http://localhost:4200'
  },
  cache: {
    cacheLocation: 'localStorage'
  }
});