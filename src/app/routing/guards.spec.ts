import { TestBed } from '@angular/core/testing';
import {
    ActivatedRouteSnapshot,
    CanActivateFn,
    CanMatchFn,
    GuardResult,
    provideRouter,
    Router,
    RouterStateSnapshot,
    UrlSegment,
    UrlTree,
} from '@angular/router';
import { AuthenticationService } from '../shared/services/authentication.service';
import { SystemRole } from '../shared/data/security';
import type { NewEventComponent } from '../user-area/pages/new-event/new-event.component';
import { authGuard } from './auth.guard';
import { notAuthGuard } from './not-auth.guard';
import { eventFormFilledGuard } from './form-filled.guard';
import { canMatchEventId } from './match-event-id.guard';

/** Stand-in for the login state the guards read. */
class FakeAuthService {
    loggedIn = false;
    roles: SystemRole[] = [];
    isLoggedIn = () => this.loggedIn;
    getRoles = () => [...this.roles];
}

describe('route guards', () => {
    let auth: FakeAuthService;

    beforeEach(() => {
        auth = new FakeAuthService();
        TestBed.configureTestingModule({
            providers: [
                provideRouter([]),
                { provide: AuthenticationService, useValue: auth },
            ],
        });
    });

    const runGuard = (guard: CanActivateFn, url: string): GuardResult =>
        TestBed.runInInjectionContext(() =>
            guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot) as GuardResult);

    /** The redirect target as URL string; fails if the guard didn't redirect. */
    const redirectOf = (result: GuardResult): string => {
        expect(result).toBeInstanceOf(UrlTree);
        return TestBed.inject(Router).serializeUrl(result as UrlTree);
    };

    describe('authGuard', () => {
        it('redirects anonymous users to the login, remembering the requested page', () => {
            const result = runGuard(authGuard(), '/user/profile');

            expect(redirectOf(result)).toBe('/user/login?redirectTo=%2Fuser%2Fprofile');
        });

        it('lets logged-in users pass when no role is needed', () => {
            auth.loggedIn = true;

            expect(runGuard(authGuard(), '/user/profile')).toBe(true);
        });

        it('lets users with the needed role pass', () => {
            auth.loggedIn = true;
            auth.roles = [SystemRole.ROLE_USER, SystemRole.ROLE_MODERATOR];

            expect(runGuard(authGuard([SystemRole.ROLE_MODERATOR]), '/moderator/events')).toBe(true);
        });

        it('sends logged-in users without the needed role to the start page', () => {
            auth.loggedIn = true;
            auth.roles = [SystemRole.ROLE_USER];

            const result = runGuard(authGuard([SystemRole.ROLE_MODERATOR]), '/moderator/events');

            expect(redirectOf(result)).toBe('/');
        });

        it('requires all needed roles', () => {
            auth.loggedIn = true;
            auth.roles = [SystemRole.ROLE_ADMIN];

            const result = runGuard(authGuard([SystemRole.ROLE_ADMIN, SystemRole.ROLE_MODERATOR]), '/administrator/users');

            expect(redirectOf(result)).toBe('/');
        });
    });

    describe('notAuthGuard', () => {
        it('lets anonymous users pass', () => {
            expect(runGuard(notAuthGuard(), '/user/login')).toBe(true);
        });

        it('sends logged-in users to the start page', () => {
            auth.loggedIn = true;

            expect(redirectOf(runGuard(notAuthGuard(), '/user/login'))).toBe('/');
        });
    });

    describe('eventFormFilledGuard', () => {
        const canLeave = (isPreviewOpen: boolean) => TestBed.runInInjectionContext(() =>
            eventFormFilledGuard()(
                { isPreviewOpen } as unknown as NewEventComponent,
                {} as ActivatedRouteSnapshot,
                {} as RouterStateSnapshot,
                {} as RouterStateSnapshot,
            ));

        it('keeps the user on the form while the preview is open', () => {
            expect(canLeave(true)).toBe(false);
        });

        it('allows leaving when the preview is closed', () => {
            expect(canLeave(false)).toBe(true);
        });
    });

    describe('canMatchEventId', () => {
        const matches = (...paths: string[]) => TestBed.runInInjectionContext(() =>
            canMatchEventId({}, paths.map(path => new UrlSegment(path, {})), {} as Parameters<CanMatchFn>[2]));

        it('matches a MongoDB ObjectId', () => {
            expect(matches('65a1f0c2e4b0a1b2c3d4e5f6')).toBe(true);
            expect(matches('65A1F0C2E4B0A1B2C3D4E5F6')).toBe(true);
        });

        it('rejects other segments', () => {
            expect(matches('new')).toBe(false);
            expect(matches('65a1f0c2e4b0a1b2c3d4e5f')).toBe(false); // 23 characters
            expect(matches('65a1f0c2e4b0a1b2c3d4e5fg')).toBe(false); // not hex
            expect(matches()).toBe(false);
        });
    });
});
