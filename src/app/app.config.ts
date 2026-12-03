import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { satPreset } from 'sat-prime/theme';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Same as provideSatUI(), but with a PrimeNG cascade layer so Tailwind utilities can override it.
    providePrimeNG({
      theme: {
        preset: satPreset,
        options: {
          darkModeSelector: '.sat-dark',
          cssLayer: { name: 'primeng', order: 'theme, base, primeng' },
        },
      },
      ripple: true,
    }),
    // Used by SatConfirmation and SatToastService.
    ConfirmationService,
    MessageService,
  ],
};
