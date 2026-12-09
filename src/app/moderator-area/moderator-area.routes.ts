import { authGuard } from '../routing/auth.guard';
import { SystemRole } from '../shared/data/security';
import { Routes } from '@angular/router';
import { ModeratorEventsComponent } from './pages/moderator-events/moderator-events.component';
import { ModeratorNoticesComponent } from './pages/moderator-notices/moderator-notices.component';

export const moderatorAreaRoutes: Routes = [

    {
        path: 'events',
        component: ModeratorEventsComponent,
        canActivate: [authGuard([SystemRole.ROLE_MODERATOR])],
    },
    {
        path: 'notices',
        component: ModeratorNoticesComponent,
        canActivate: [authGuard([SystemRole.ROLE_MODERATOR])],
    },
];
