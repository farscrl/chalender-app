import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { first, Subject, Subscription } from 'rxjs';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { OnAttach, OnDetach } from '../../../routing/app-router-outlet.directive';
import { IframeService } from '../../../services/iframe.service';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { rmLocale } from '../../../shared/utils/day-js-locale';
import { NoticesFilterService } from '../../../shared/services/notices-filter.service';
import { ScrollPositionService } from '../../../services/scroll-position.service';
import { FilterScrollPositionDirective } from '../../../shared/directives/filter-scroll-position.directive';
import { NoticesFilterComponent } from '../../../components/notices/notices-filter/notices-filter.component';
import { NoticesListCardsComponent } from '../../../components/notices/notices-list/notices-list-cards/notices-list-cards.component';
import { NoticesListTableComponent } from '../../../components/notices/notices-list/notices-list-table/notices-list-table.component';
import { NewNoticeButtonComponent } from '../../../shared/components/new-notice-button/new-notice-button.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-notices-list',
    templateUrl: './notices-list.component.html',
    styleUrls: ['./notices-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FilterScrollPositionDirective, NoticesFilterComponent, NoticesListCardsComponent, NoticesListTableComponent, NewNoticeButtonComponent, TranslatePipe]
})
export class NoticesListComponent implements OnInit, OnAttach, OnDetach, OnDestroy {
    noticesFilterService = inject(NoticesFilterService);
    private notificationsService = inject(NotificationsService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    iframeService = inject(IframeService);
    private scrollPositionService = inject(ScrollPositionService);

    resetFiltersCommandSubject: Subject<void> = new Subject<void>();
    createSubscriptionCommandSubject: Subject<void> = new Subject<void>();

    private noticesFilterUrlParamSubscription?: Subscription;

    constructor() {
        this.router.events.pipe(takeUntilDestroyed()).subscribe(
            (event) => {
                if (event instanceof NavigationStart) {
                    // hide notifications on page leave
                    if (this.router.url === '/notices/') {
                        this.notificationsService.clearMessages();
                    }
                }
            });
    }

    ngOnInit() {
        dayjs.extend(customParseFormat);
        dayjs.locale('rm', rmLocale);

        this.noticesFilterService.search();

        this.route.queryParams.pipe(first()).subscribe(params => {
            if (!!params['genres']) {
                const genres: number[] = params['genres'].split(",");
                genres.forEach(genreId => {
                    this.noticesFilterService.toggleGenre(+genreId);
                });
            }

            if (!!params['searchTerm']) {
                this.noticesFilterService.setSearchterm(params['searchTerm'])
            }

            this.startUrlSync();
        });
    }

    onAttach(): void {
        const scrollPosition = this.scrollPositionService.getNoticeBoardScrollPosition();
        window.scrollTo({
            top: scrollPosition,
            behavior: 'instant',
        });

        this.startUrlSync();
    }

    onDetach(): void {
        this.scrollPositionService.setNoticeBoardScrollPosition(window.scrollY);
        this.stopUrlSync();
    }

    ngOnDestroy() {
        this.stopUrlSync();
    }

    /**
     * Keeps the URL query params in sync with the filter. Only runs while the list is attached:
     * when detached (reuse strategy), navigating relative to this route would leave the current page.
     */
    private startUrlSync() {
        this.stopUrlSync();
        this.noticesFilterUrlParamSubscription = this.noticesFilterService.getNoticesFilterUrlParamsObservable().subscribe((params) => {
            /*this.router.navigate(
                [],
                {
                    relativeTo: this.route,
                    queryParams: params,
                    queryParamsHandling: '',
                }
            );*/
        });
    }

    private stopUrlSync() {
        this.noticesFilterUrlParamSubscription?.unsubscribe();
        this.noticesFilterUrlParamSubscription = undefined;
    }

    toggleFilter() {
        this.noticesFilterService.isFilterCollapsed = !this.noticesFilterService.isFilterCollapsed;
    }

    resetFilters() {
        this.resetFiltersCommandSubject.next();
    }

    createSubscription() {
        this.createSubscriptionCommandSubject.next();
    }
}
