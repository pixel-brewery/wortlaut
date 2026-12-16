// #region Imports

import type { ApplicationConfig } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import {
  provideDialogs,
  provideMessageBoxes,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { provideCore } from '@pixel-brewery/wortlaut-frontend-core';
import { provideShell, SHELL_NAVIGATION } from '@pixel-brewery/wortlaut-frontend-shell';
import { provideWortlautDesign } from '@pixel-brewery/wortlaut-frontend-ui';
import { navigation } from './Navigation';
import { routes } from './Routes';

// #endregion

/**
 * The composition of the renderer. The app loads from a file, so its routes live in the hash. Dialogs and message
 * boxes open through Mosaik's services, each from its own view.
 */
export const ShellConfig: ApplicationConfig = {
  providers: [
    provideCore(),
    provideRouter(routes, withHashLocation()),
    provideWortlautDesign(),
    provideDialogs(),
    provideMessageBoxes(),
    provideShell(),
    { provide: SHELL_NAVIGATION, useValue: navigation },
  ],
};
