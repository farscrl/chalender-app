import { CanActivateFn, Router } from '@angular/router';
import { inject } from "@angular/core";
import { AuthenticationService } from '../shared/services/authentication.service';
import { SystemRole } from '../shared/data/security';


export function authGuard(neededRoles: SystemRole[] = []): CanActivateFn {
    return (route, state) => {
        const authService = inject(AuthenticationService);
        const router: Router = inject(Router);

        if (!authService.isLoggedIn()) {
            return router.createUrlTree(['/user/login'], {queryParams: {redirectTo: state.url}});
        }

        const userRoles = authService.getRoles();
        if (!neededRoles.every(role => userRoles.includes(role))) {
            // logged in, but without the needed role: logging in again wouldn't help
            return router.createUrlTree(['/']);
        }

        return true;
    }
}
