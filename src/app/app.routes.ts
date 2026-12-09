import { Routes } from '@angular/router';
import { EventsListComponent } from './pages/events/events-list/events-list.component';
import { NotFoundComponent } from './pages/static/not-found/not-found.component';
import { canMatchEventId } from './routing/match-event-id.guard';

export const appRoutes: Routes = [
    {
        path: 'user',
        loadChildren: () =>
            import('./user-area/user-area.routes').then(m => m.userAreaRoutes),
    },
    {
        path: 'moderator',
        loadChildren: () =>
            import('./moderator-area/moderator-area.routes').then(m => m.moderatorAreaRoutes),
    },
    {
        path: 'administrator',
        loadChildren: () =>
            import('./admin-area/admin-area.routes').then(m => m.adminAreaRoutes),
    },
    { path: 'admin', children: [] },
    {
        path: 'help',
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./pages/static/help/help.component').then(m => m.HelpComponent),
            },
            {
                path: 'iframe',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./pages/static/help-iframe/help-iframe.component').then(m => m.HelpIframeComponent),
            },
        ],
    },
    {
        path: 'organisation',
        pathMatch: 'full',
        loadComponent: () =>
            import('./pages/static/organisation/organisation.component').then(m => m.OrganisationComponent),
    },
    {
        path: 'imprint',
        pathMatch: 'full',
        loadComponent: () =>
            import('./pages/static/imprint/imprint.component').then(m => m.ImprintComponent),
    },
    {
        path: 'notices',
        children: [
            {
                path: ':id',
                canMatch: [canMatchEventId],
                pathMatch: 'full',
                loadComponent: () =>
                    import('./pages/notices/notices-details/notices-details.component').then(m => m.NoticesDetailsComponent),
            },
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./pages/notices/notices-list/notices-list.component').then(m => m.NoticesListComponent),
                data: { reuseRouteKey: 'notices-list' },
            },
        ],
    },
    {
        path: 'privacy',
        pathMatch: 'full',
        loadComponent: () =>
            import('./pages/static/privacy/privacy.component').then(m => m.PrivacyComponent),
    },

    // event details & list
    {
        path: ':id',
        canMatch: [canMatchEventId],
        pathMatch: 'full',
        loadComponent: () =>
            import('./pages/events/events-details/events-details.component').then(m => m.EventsDetailsComponent),
    },
    {
        path: '',
        pathMatch: 'full',
        component: EventsListComponent,
        data: { reuseRouteKey: 'events-list' },
    },
    { path: '**', pathMatch: 'full', component: NotFoundComponent },
];
