import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { OnAttach, OnDetach } from '../../../routing/app-router-outlet.directive';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { EventsFilterService } from '../../../shared/services/events-filter.service';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { rmLocale } from '../../../shared/utils/day-js-locale';
import { first, Subject, Subscription } from 'rxjs';
import { IframeService } from '../../../services/iframe.service';
import { ScrollPositionService } from '../../../services/scroll-position.service';
import { FilterScrollPositionDirective } from '../../../shared/directives/filter-scroll-position.directive';
import { EventFilterComponent } from '../../../components/events/event-filter/event-filter.component';
import { EventsListCardsComponent } from '../../../components/events/events-list/events-list-cards/events-list-cards.component';
import { EventsListTableComponent } from '../../../components/events/events-list/events-list-table/events-list-table.component';
import { NewEventButtonComponent } from '../../../shared/components/new-event-button/new-event-button.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-events-list',
    templateUrl: './events-list.component.html',
    styleUrls: ['./events-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FilterScrollPositionDirective, EventFilterComponent, EventsListCardsComponent, EventsListTableComponent, NewEventButtonComponent, TranslatePipe]
})
export class EventsListComponent implements OnInit, OnAttach, OnDetach, OnDestroy {
    eventsFilterService = inject(EventsFilterService);
    private notificationsService = inject(NotificationsService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    iframeService = inject(IframeService);
    private scrollPositionService = inject(ScrollPositionService);

    resetFiltersCommandSubject: Subject<void> = new Subject<void>();
    createSubscriptionCommandSubject: Subject<void> = new Subject<void>();

    private eventFilterUrlParamSubscription?: Subscription;

    constructor() {
        this.router.events.pipe(takeUntilDestroyed()).subscribe(
            (event) => {
                if (event instanceof NavigationStart) {
                    // hide notifications on page leave
                    if (this.router.url === '/') {
                        this.notificationsService.clearMessages();
                    }
                }
            });
    }

    ngOnInit() {
        dayjs.extend(customParseFormat);
        dayjs.locale('rm', rmLocale);

        this.eventsFilterService.search();

        this.route.queryParams.pipe(first()).subscribe(params => {
            if (!!params['regions']) {
                const regions: number[] = params['regions'].split(',');
                regions.forEach(regionId => {
                    this.eventsFilterService.toggleRegion(+regionId);
                });
            }

            if (!!params['genres']) {
                const genres: number[] = params['genres'].split(',');
                genres.forEach(genreId => {
                    this.eventsFilterService.toggleGenre(+genreId);
                });
            }

            if (!!params['startDate']) {
                const data = params['startDate'].split('-');
                this.eventsFilterService.setStartDate({ day: +data[0], month: +data[1], year: +data[2] });
            }

            if (!!params['searchTerm']) {
                this.eventsFilterService.setSearchterm(params['searchTerm']);
            }

            this.startUrlSync();
        });
    }

    onAttach(): void {
        const scrollPosition = this.scrollPositionService.getEventsScrollPosition();
        window.scrollTo({
            top: scrollPosition,
            behavior: 'instant',
        });

        this.startUrlSync();
    }

    onDetach(): void {
        this.scrollPositionService.setEventsScrollPosition(window.scrollY);
        this.stopUrlSync();
    }

    ngOnDestroy() {
        this.stopUrlSync();
    }

    /**
     * Keeps the URL query params in sync with the filter. Only runs while the list is attached:
     * when detached (reuse strategy), navigating relative to this route would leave the current page.
     * The filter params are a BehaviorSubject, so (re)starting also restores the URL immediately.
     */
    private startUrlSync() {
        this.stopUrlSync();
        this.eventFilterUrlParamSubscription = this.eventsFilterService.getEventFilterUrlParamsObservable().subscribe((params) => {
            this.router.navigate(
                [],
                {
                    relativeTo: this.route,
                    queryParams: params,
                    queryParamsHandling: '',
                },
            );
        });
    }

    private stopUrlSync() {
        this.eventFilterUrlParamSubscription?.unsubscribe();
        this.eventFilterUrlParamSubscription = undefined;
    }

    toggleFilter() {
        this.eventsFilterService.isFilterCollapsed = !this.eventsFilterService.isFilterCollapsed;
    }

    resetFilters() {
        this.resetFiltersCommandSubject.next();
    }

    createSubscription() {
        this.createSubscriptionCommandSubject.next();
    }
}
