import { ApplicationRef, DOCUMENT, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter, interval } from 'rxjs';

const UPDATE_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours

/**
 * Makes sure open tabs and installed PWAs pick up new deployments.
 *
 * - Checks for a new version periodically (long-open PWAs otherwise never notice deployments).
 * - When a new version is ready, it is applied silently after the next in-app navigation
 *   by reloading the page. Reloading after (not before) the navigation keeps route guards,
 *   browser history and internal redirects intact, and never interrupts the current page.
 * - If the service worker reports an unrecoverable state (e.g. cached files of the running
 *   version were removed by a deployment), the page is reloaded right away.
 */
@Injectable({
    providedIn: 'root',
})
export class AppUpdateService {
    private swUpdate = inject(SwUpdate);
    private router = inject(Router);
    private appRef = inject(ApplicationRef);
    private document = inject(DOCUMENT);
    private platformId = inject(PLATFORM_ID);

    private updateReady = false;

    init(): void {
        if (!isPlatformBrowser(this.platformId) || !this.swUpdate.isEnabled) {
            return;
        }

        this.swUpdate.versionUpdates
            .pipe(filter((event): event is VersionReadyEvent => event.type === 'VERSION_READY'))
            .subscribe(() => {
                this.updateReady = true;
            });

        this.swUpdate.unrecoverable.subscribe(() => {
            this.document.location.reload();
        });

        this.router.events
            .pipe(filter((event) => event instanceof NavigationEnd))
            .subscribe(() => {
                if (this.updateReady) {
                    this.document.location.reload();
                }
            });

        // start the periodic check only once the app is stable, so the interval
        // doesn't delay the service worker registration ('registerWhenStable')
        this.appRef.whenStable().then(() => {
            interval(UPDATE_CHECK_INTERVAL_MS).subscribe(() => {
                this.swUpdate.checkForUpdate().catch(() => {
                    // e.g. offline: try again at the next interval
                });
            });
        });
    }
}
