import { authGuard } from '../routing/auth.guard';
import { SystemRole } from '../shared/data/security';
import { Routes } from '@angular/router';
import { UsersComponent } from './pages/users/users.component';

export const adminAreaRoutes: Routes = [
    {
        path: 'users',
        component: UsersComponent,
        canActivate: [authGuard([SystemRole.ROLE_ADMIN])],
    },
];
