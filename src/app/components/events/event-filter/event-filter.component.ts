import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject, output, viewChild, input } from '@angular/core';
import { NgbCalendar, NgbDate, NgbDatepicker, NgbDateStruct, NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { NotLoggedInComponent } from '../../modals/not-logged-in/not-logged-in.component';
import { Router } from '@angular/router';
import { Genre, Region } from '../../../shared/data/static-data';
import { StaticDataService } from '../../../shared/services/static-data.service';
import { EventsFilterService } from '../../../shared/services/events-filter.service';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { EventsSubscription } from '../../../shared/data/subscription';
import { Observable, Subscription as RxSubscription } from 'rxjs';
import { NewEventsSubscriptionComponent } from '../../modals/new-events-subscription/new-events-subscription.component';
import { FormsModule } from '@angular/forms';
import { DatepickerHeaderComponent } from '../../datepicker-header/datepicker-header.component';
import { TranslatePipe } from '@ngx-translate/core';


@Component({
    selector: 'app-event-filter',
    templateUrl: './event-filter.component.html',
    styleUrls: ['./event-filter.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, DatepickerHeaderComponent, NgbDatepicker, TranslatePipe]
})
export class EventFilterComponent implements OnInit, OnDestroy {
    private staticData = inject(StaticDataService);
    eventsFilterService = inject(EventsFilterService);
    private authService = inject(AuthenticationService);
    private calendar = inject(NgbCalendar);
    private modalService = inject(NgbModal);
    private router = inject(Router);

    genres: Genre[] = [];
    regions: Region[] = [];

    selectedRegionIds: number[] = [];
    selectedGenreIds: number[] = [];
    selectedStartDate: NgbDateStruct;
    searchTerm: string = '';

    readonly resetFilterCommand = input<Observable<void>>();

    readonly createSubscriptionCommand = input<Observable<void>>();

    readonly hideFilterIfNeeded = output<void>();

    readonly datepicker = viewChild.required<NgbDatepicker>('datepicker');

    private selectedGenresSubscription?: RxSubscription;
    private selectedRegionsSubscription?: RxSubscription;
    private selectedStartDateSubscription?: RxSubscription;
    private searchTermSubscription?: RxSubscription;

    private resetFilterCommandSubscription?: RxSubscription;
    private createSubscriptionCommandSubscription?: RxSubscription;

    constructor() {
        this.selectedStartDate = this.calendar.getToday();
    }

    ngOnInit(): void {
        this.loadStaticData();
        this.loadCurrentFilters();

        const resetFilterCommand = this.resetFilterCommand();
        if (resetFilterCommand) {
            this.resetFilterCommandSubscription = resetFilterCommand.subscribe(() => {
                this.resetFilters();
            });
        }
        const createSubscriptionCommand = this.createSubscriptionCommand();
        if (createSubscriptionCommand) {
            this.createSubscriptionCommandSubscription = createSubscriptionCommand.subscribe(() => {
                this.createSubscription();
            });
        }
    }

    ngOnDestroy(): void {
        if (this.selectedGenresSubscription) {
            this.selectedGenresSubscription.unsubscribe();
        }
        if (this.selectedRegionsSubscription) {
            this.selectedRegionsSubscription.unsubscribe();
        }
        if (this.selectedStartDateSubscription) {
            this.selectedStartDateSubscription.unsubscribe();
        }
        if (this.searchTermSubscription) {
            this.searchTermSubscription.unsubscribe();
        }
        if (this.resetFilterCommandSubscription) {
            this.resetFilterCommandSubscription.unsubscribe();
        }
        if (this.createSubscriptionCommandSubscription) {
            this.createSubscriptionCommandSubscription.unsubscribe();
        }
    }

    toggleRegion(regionId: number) {
        this.eventsFilterService.toggleRegion(regionId);
    }

    toggleGenre(genreId: number) {
        this.eventsFilterService.toggleGenre(genreId);
    }

    dateSelected(date: NgbDate) {
        this.eventsFilterService.setStartDate(date);
    }

    searchTermUpdated() {
        this.eventsFilterService.setSearchterm(this.searchTerm);
    }

    resetFilters() {
        this.eventsFilterService.resetFilters();
        this.hideFilterIfNeeded.emit();

        this.datepicker().navigateTo(this.calendar.getToday());
    }

    createSubscription() {
        if (!this.authService.isLoggedIn()) {
            const modalRef = this.modalService.open(NotLoggedInComponent, {size: 'md', centered: true});

            modalRef.closed.subscribe(reason => {
                if (reason === 'login') {
                    this.hideFilterIfNeeded.emit();
                    this.router.navigateByUrl("/user/login");
                }
            });

            return;
        }

        const subscription = new EventsSubscription();
        subscription.genres = this.genres.filter(genre => this.selectedGenreIds.includes(genre.id));
        subscription.regions = this.regions.filter(region => this.selectedRegionIds.includes(region.id));
        subscription.searchTerm = this.searchTerm;

        const modalRef = this.modalService.open(NewEventsSubscriptionComponent, {size: 'lg', centered: true});
        modalRef.componentInstance.subscription = subscription;
    }

    close() {
        this.hideFilterIfNeeded.emit();
    }

    private loadStaticData() {
        this.staticData.getGenres().subscribe(genres => {
            if (!genres) {
                this.genres = [];
                return;
            }

            this.genres = genres;
        });

        this.staticData.getRegions().subscribe(regions => {
            if (!regions) {
                this.regions = [];
                return;
            }
            this.regions = regions;
        });
    }

    private loadCurrentFilters() {
        this.selectedGenresSubscription = this.eventsFilterService.getGenresObservable().subscribe(genres => {
            this.selectedGenreIds = genres;
        });
        this.selectedRegionsSubscription = this.eventsFilterService.getRegionsObservable().subscribe(regions => {
            this.selectedRegionIds = regions;
        });
        this.selectedStartDateSubscription = this.eventsFilterService.getStartDateObservable().subscribe(startDate => {
            this.selectedStartDate = startDate;
        });
        this.searchTermSubscription = this.eventsFilterService.getSearchTermObservable().subscribe(searchTerm => {
            this.searchTerm = searchTerm;
        });
    }
}
