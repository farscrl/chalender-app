import { ApplicationConfig, mergeApplicationConfig, TransferState } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { serverRoutes } from './app.routes.server';
import { appConfig } from './app.config';
import { TranslateLoader } from '@ngx-translate/core';
import { translateServerLoaderFactory } from './shared/utils/translate-server.loader';

const serverConfig: ApplicationConfig = {
    providers: [
        provideServerRendering(withRoutes(serverRoutes)),
        // only swap the loader (read translations from disk); the rest of the translate config comes from app.config.ts
        {
            provide: TranslateLoader,
            useFactory: translateServerLoaderFactory,
            deps: [TransferState],
        },
    ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
