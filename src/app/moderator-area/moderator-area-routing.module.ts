import { NgModule } from '@angular/core';
import { authGuard } from '../routing/auth.guard';
import { SystemRole } from '../shared/data/security';
import { RouterModule, Routes } from '@angular/router';
import { ModeratorEventsComponent } from './pages/moderator-events/moderator-events.component';
import { ModeratorNoticesComponent } from './pages/moderator-notices/moderator-notices.component';

const routes: Routes = [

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

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class ModeratorAreaRoutingModule {
}
