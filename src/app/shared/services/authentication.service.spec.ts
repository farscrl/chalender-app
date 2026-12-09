import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SsrCookieService } from 'ngx-cookie-service-ssr';
import { AuthenticationService } from './authentication.service';
import { SystemRole } from '../data/security';

/** Unsigned JWT with the given claims; the frontend only decodes tokens, it never verifies them. */
function fakeToken(claims: object): string {
    const encode = (part: object) => btoa(JSON.stringify(part))
        .replace(/=+$/, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
    return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}.signature`;
}

const inOneHour = () => Math.floor(Date.now() / 1000) + 3600;
const oneHourAgo = () => Math.floor(Date.now() / 1000) - 3600;

/** In-memory stand-in for the cookie service. */
class FakeCookieService {
    store = new Map<string, string>();
    check = (name: string) => this.store.has(name);
    get = (name: string) => this.store.get(name) ?? '';
    set = vi.fn((name: string, value: string) => {
        this.store.set(name, value);
    });
    delete = vi.fn((name: string) => {
        this.store.delete(name);
    });
}

describe('AuthenticationService', () => {
    let cookies: FakeCookieService;

    beforeEach(() => {
        cookies = new FakeCookieService();
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: SsrCookieService, useValue: cookies },
            ],
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    // the service reads the cookie in its constructor, so set cookies before calling this
    const createService = () => TestBed.inject(AuthenticationService);

    describe('without a token', () => {
        it('is logged out and has no roles', () => {
            const service = createService();

            expect(service.isLoggedIn()).toBe(false);
            expect(service.getToken()).toBe('');
            expect(service.getRoles()).toEqual([]);
            expect(service.getEmail()).toBe('');
            expect(service.isUser()).toBe(false);
        });
    });

    describe('authSuccess()', () => {
        it('stores the token in the cookie and logs in', () => {
            const service = createService();
            const token = fakeToken({ email: 'anna@example.org', roles: ['ROLE_USER'], exp: inOneHour() });

            service.authSuccess(token);

            expect(cookies.set).toHaveBeenCalledWith('token', token, { path: '/' });
            expect(service.isLoggedIn()).toBe(true);
            expect(service.getToken()).toBe(token);
            expect(service.getEmail()).toBe('anna@example.org');
        });

        it('maps the role claims to system roles and ignores unknown ones', () => {
            const service = createService();

            service.authSuccess(fakeToken({ roles: ['ROLE_USER', 'ROLE_MODERATOR', 'ROLE_UNKNOWN'], exp: inOneHour() }));

            expect(service.getRoles()).toEqual([SystemRole.ROLE_USER, SystemRole.ROLE_MODERATOR]);
            expect(service.isUser()).toBe(true);
            expect(service.isModerator()).toBe(true);
            expect(service.isAdmin()).toBe(false);
        });

        it('replaces the roles of a previous token', () => {
            const service = createService();
            service.authSuccess(fakeToken({ roles: ['ROLE_ADMIN'], exp: inOneHour() }));

            service.authSuccess(fakeToken({ roles: ['ROLE_USER'], exp: inOneHour() }));

            expect(service.getRoles()).toEqual([SystemRole.ROLE_USER]);
            expect(service.isAdmin()).toBe(false);
        });
    });

    describe('token from the cookie', () => {
        it('restores the login of a valid token', () => {
            cookies.store.set('token', fakeToken({ roles: ['ROLE_ADMIN'], exp: inOneHour() }));

            const service = createService();

            expect(service.isLoggedIn()).toBe(true);
            expect(service.isAdmin()).toBe(true);
        });

        it('drops an invalid token and stays logged out', () => {
            cookies.store.set('token', 'not-a-jwt');

            const service = createService();

            expect(service.isLoggedIn()).toBe(false);
            expect(service.getToken()).toBe('');
            expect(cookies.delete).toHaveBeenCalledWith('token', '/');
        });
    });

    describe('expiry', () => {
        it('treats an expired token as logged out and removes the cookie', () => {
            cookies.store.set('token', fakeToken({ roles: ['ROLE_USER'], exp: oneHourAgo() }));
            const service = createService();

            expect(service.isLoggedIn()).toBe(false);
            expect(service.isUser()).toBe(false);
            expect(service.getRoles()).toEqual([]);
            expect(cookies.delete).toHaveBeenCalledWith('token', '/');
        });

        it('treats a token without expiry as expired', () => {
            const service = createService();

            service.authSuccess(fakeToken({ roles: ['ROLE_USER'] }));

            expect(service.isTokenExpired()).toBe(true);
            expect(service.isLoggedIn()).toBe(false);
        });

        it('logs out when the token expires while the app is open', () => {
            const exp = inOneHour();
            const service = createService();
            service.authSuccess(fakeToken({ roles: ['ROLE_USER'], exp }));
            expect(service.isLoggedIn()).toBe(true);

            vi.spyOn(Date, 'now').mockReturnValue(exp * 1000 + 1);

            expect(service.isLoggedIn()).toBe(false);
            expect(service.getToken()).toBe('');
        });
    });

    describe('logout()', () => {
        it('clears the login and deletes the cookie', () => {
            const service = createService();
            service.authSuccess(fakeToken({ email: 'anna@example.org', roles: ['ROLE_USER'], exp: inOneHour() }));

            service.logout();

            expect(service.isLoggedIn()).toBe(false);
            expect(service.getRoles()).toEqual([]);
            expect(service.getEmail()).toBe('');
            expect(cookies.delete).toHaveBeenCalledWith('token', '/');
        });
    });
});
