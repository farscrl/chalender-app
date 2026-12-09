import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SystemRole } from '../data/security';
import { SsrCookieService } from 'ngx-cookie-service-ssr';
import { jwtDecode } from 'jwt-decode';
import { UserDto } from '../data/user';
import { environment } from '../../../environments/environment';

const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
};

// URLSearchParams is used for form bodies because Angular's HttpParams leaves '+' unencoded,
// which the server would decode as a space.
const formOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
};

interface TokenClaims {
    id?: string;
    email?: string;
    roles?: string[];
    exp?: number;
}

@Injectable({
    providedIn: 'root',
})
export class AuthenticationService {
    private http = inject(HttpClient);
    private cookieService = inject(SsrCookieService);

    private TOKEN_KEY = 'token';

    private token = '';
    private systemRoles: SystemRole[] = [];

    constructor() {
        if (this.cookieService.check(this.TOKEN_KEY)) {
            this.setToken(this.cookieService.get(this.TOKEN_KEY));
        }
    }

    isLoggedIn(): boolean {
        if (this.isTokenExpired()) {
            this.logout();
            return false;
        }
        return !!this.token;
    }

    login(email: string, password: string): Observable<any> {
        return this.http.post(environment.apiBasePath + 'user/auth/signin', {
            email: email,
            password: password,
        }, httpOptions);
    }

    register(email: string, password: string, firstName: string, lastName: string, organisation: string): Observable<any> {
        return this.http.post(environment.apiBasePath + 'user/auth/signup', {
            firstName: firstName,
            lastName: lastName,
            organisation: organisation,
            email: email,
            password: password,
            socialProvider: 'LOCAL',
        }, httpOptions);
    }

    confirmEmail(code: string): Observable<any> {
        const body = new URLSearchParams({ code }).toString();
        return this.http.post(environment.apiBasePath + 'user/auth/confirm-email', body, formOptions);
    }

    resetPassword(email: string): Observable<any> {
        const body = new URLSearchParams({ email }).toString();
        return this.http.post(environment.apiBasePath + 'user/auth/reset-password', body, formOptions);
    }

    resetRedefinePassword(token: string, password: string): Observable<any> {
        const body = new URLSearchParams({ token, password }).toString();
        return this.http.post(environment.apiBasePath + 'user/auth/redefine-password', body, formOptions);
    }

    loadProfile(): Observable<UserDto> {
        return this.http.get<UserDto>(environment.apiBasePath + 'user/auth/profile', httpOptions);
    }

    saveProfile(userDto: UserDto): Observable<UserDto> {
        return this.http.post<UserDto>(environment.apiBasePath + 'user/auth/profile', JSON.stringify(userDto), httpOptions);
    }

    changePassword(currentPassword: string, newPassword: string): Observable<any> {
        return this.http.post(environment.apiBasePath + 'user/auth/change-password', {
            currentPassword: currentPassword,
            newPassword: newPassword,
        }, httpOptions);
    }

    deleteProfile(password: string, mode: string): Observable<void> {
        const data = {
            password: password,
            mode: mode,
        };
        return this.http.post<void>(environment.apiBasePath + 'user/auth/profile/delete', JSON.stringify(data), httpOptions);
    }

    logout(): void {
        this.token = '';
        this.cookieService.delete(this.TOKEN_KEY, '/');
    }

    authSuccess(token: string): void {
        this.cookieService.set(this.TOKEN_KEY, token, { path: '/' });
        this.setToken(token);
    }

    getToken(): string {
        return this.token;
    }

    isAdmin(): boolean {
        return this.hasSystemRole(SystemRole.ROLE_ADMIN);
    }

    isModerator() {
        return this.hasSystemRole(SystemRole.ROLE_MODERATOR);
    }

    isUser() {
        return this.hasSystemRole(SystemRole.ROLE_USER);
    }

    private setToken(token: string) {
        if (token) {
            this.reset();

            const claims = this.decodeToken(token);
            if (!claims) {
                // invalid token (e.g. corrupted cookie): drop it, so the user is simply logged out
                this.logout();
                return;
            }

            this.token = token;
            this.resolveFeatures(claims);
        }
    }

    private reset() {
        this.token = '';
        this.systemRoles = [];
    }

    private resolveFeatures(claims: TokenClaims) {
        (claims.roles ?? []).forEach(authority => {
            const role = SystemRole[authority as keyof typeof SystemRole];
            // numeric enum: also has reverse mappings ("0" → "ROLE_USER"), so check for a number
            if (typeof role === 'number') {
                this.systemRoles.push(role);
            }
        });
    }

    private decodeToken(token: string): TokenClaims | null {
        try {
            return jwtDecode<TokenClaims>(token);
        } catch {
            return null;
        }
    }

    hasSystemRole(systemRole: SystemRole) {
        return this.isLoggedIn() && this.systemRoles.indexOf(systemRole) !== -1;
    }

    public getId(): string {
        return this.getDecodedToken().id ?? '';
    }

    public getEmail(): string {
        return this.getDecodedToken().email ?? '';
    }

    public getRoles(): SystemRole[] {
        // note: these are the role strings from the token, not SystemRole values (see plans/todo.md)
        return (this.getDecodedToken().roles ?? []) as unknown as SystemRole[];
    }

    public getDecodedToken(): TokenClaims {
        if (this.token) {
            return this.decodeToken(this.token) ?? {};
        }
        return {};
    }

    public isTokenExpired(): boolean {
        const decodedToken = this.getDecodedToken();
        if (!decodedToken.exp) {
            return true;
        }

        return Date.now() > decodedToken.exp * 1000;
    }
}
