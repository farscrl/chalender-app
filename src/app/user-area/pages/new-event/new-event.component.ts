import { Component, ElementRef, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EventPreviewComponent } from '../../../components/event-preview/event-preview.component';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { Router } from '@angular/router';
import { EventLanguage, Genre, Region } from '../../../shared/data/static-data';
import { Document, EventDto, EventOccurrences, Image, PublicationTypes } from '../../../shared/data/event';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { StaticDataService } from '../../../shared/services/static-data.service';
import { EventsService } from '../../../shared/services/events.service';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { rmLocale } from '../../../shared/utils/day-js-locale';
import { minCheckboxValidator } from '../../../shared/validators/mincheckbox.validator';
import { debounceTime, fromEvent, take } from 'rxjs';
import { TermsComponent } from '../../../shared/components/terms/terms.component';
import { dateValidator, atLeastOneFutureOccurrenceValidator } from '../../../shared/validators/date.validator';
import { DatesUtil } from '../../../shared/utils/dates.util';
import { InfoButtonComponent } from '../../../shared/components/forms/info-button/info-button.component';
import { FileListComponent } from '../../../shared/components/file-list/file-list.component';
import { FileUploadComponent } from '../../../shared/components/file-upload/file-upload.component';
import { TranslatePipe } from '@ngx-translate/core';

const regexUrl = '^(http:\\/\\/www\\.|https:\\/\\/www\\.|http:\\/\\/|https:\\/\\/)?[a-z0-9]+([\\-\\.]{1}[a-z0-9]+)*\\.[a-z]{2,5}(:[0-9]{1,5})?(\\/.*)?$';

/**
 * Raw value of one occurrence form group. `date` comes from `<input type="date">` (YYYY-MM-DD).
 * `start`/`end` are missing for all-day occurrences (disabled controls are not part of `.value`),
 * `occurrenceUid` only exists for occurrences of an event being edited.
 */
interface OccurrenceFormValue {
    date: string;
    start?: string;
    end?: string;
    isAllDay?: boolean;
    isCancelled?: boolean;
    occurrenceUid?: string;
}

@Component({
    selector: 'app-new-event',
    templateUrl: './new-event.component.html',
    styleUrls: ['./new-event.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, InfoButtonComponent, FileListComponent, FileUploadComponent, TranslatePipe]
})
export class NewEventComponent implements OnInit {
    private authService = inject(AuthenticationService);
    private staticData = inject(StaticDataService);
    private fb = inject(FormBuilder);
    private eventsService = inject(EventsService);
    private modalService = inject(NgbModal);
    private router = inject(Router);
    private notificationsService = inject(NotificationsService);
    private el = inject(ElementRef);
    private datesUtil = inject(DatesUtil);

    // static data
    genres: Genre[] = [];
    regions: Region[] = [];
    eventLanguages: EventLanguage[] = [];

    images: Image[] = [];
    documents: Document[] = [];
    isUploadingImage = false;
    isUploadingDocument = false;

    f: FormGroup = new FormGroup({});

    isLoggedIn = false;
    isPreviewOpen = false;

    isSaving = false;

    private eventToChangeId?: string;
    private eventToChange?: EventDto;
    private returnToModeratorView = false;

    constructor() {
        const navigation = this.router.currentNavigation();
        if (navigation && navigation.extras.state) {
            const event = navigation.extras.state['event'];
            if (event) {
                this.eventToChangeId = event.id;
            }

            const returnToModeratorView = navigation.extras.state['returnToModeratorView'];
            if (returnToModeratorView) {
                this.returnToModeratorView = true;
            }
        }
    }

    ngOnInit(): void {
        dayjs.extend(customParseFormat);
        dayjs.locale('rm', rmLocale);

        this.initForm();
        this.loadStaticData();

        if (this.eventToChangeId) {
            this.eventsService.getEvent(this.eventToChangeId).subscribe(event => {
                this.eventToChange = event;
                this.initForm();
            });
        }
    }

    onSubmit(isDraft: boolean) {
        this.f.markAllAsTouched();

        if (!isDraft) {
            if (!this.f.valid) {
                this.scrollToFirstInvalidControl();
                return;
            }
        }

        this.isSaving = true;
        const event = this.transformToEventDto(isDraft);

        if (this.eventToChange) {
            event.id = this.eventToChange.id;
            this.eventsService.updateEvent(event).subscribe({
                next: (event: EventDto) => {
                    if (isDraft) {
                        this.notificationsService.successMessage(
                            'Actualisà il sboz',
                            'Ti has memorisà cun success in sboz per l’occurrenza «' + event.title + '».',
                        );
                    } else {
                        this.notificationsService.successMessage(
                            'Grazia fitg',
                            'La redacziun controllescha ussa l’occurrenza «' + event.title + '». Quai po cuzzar in amen.',
                        );
                    }

                    if (this.returnToModeratorView) {
                        this.router.navigateByUrl('/moderator/events');
                    } else {
                        this.router.navigateByUrl('/user/events');
                    }
                    this.isSaving = false;
                },
                error: error => {
                    this.isSaving = false;
                    console.error(error);
                },
            });
        } else {
            this.eventsService.createEvent(event).subscribe({
                next: event => {
                    if (isDraft) {
                        this.notificationsService.successMessage(
                            'Creà il sboz',
                            'Ti has memorisà cun success in sboz per l’occurrenza «' + event.title + '».',
                        );
                    } else {
                        this.notificationsService.successMessage(
                            'Grazia fitg',
                            'La redacziun controllescha ussa l’occurrenza «' + event.title + '». Quai po cuzzar in amen.',
                        );
                    }

                    if (this.isLoggedIn) {
                        if (this.returnToModeratorView) {
                            this.router.navigateByUrl('/moderator/events');
                        } else {
                            this.router.navigateByUrl('/user/events');
                        }
                    } else {
                        this.router.navigateByUrl('/');
                    }
                    this.isSaving = false;
                },
                error: err => {
                    this.isSaving = false;
                    console.error(err);
                },
            });
        }
    }

    preview() {
        this.isPreviewOpen = true;
        const dto = this.transformToEventDto(true);
        const modalRef = this.modalService.open(EventPreviewComponent, { size: 'xl', centered: true });
        modalRef.componentInstance.eventDto = dto;
        modalRef.closed.subscribe(() => {
            this.isPreviewOpen = false;
        });
        modalRef.dismissed.subscribe(() => {
            this.isPreviewOpen = false;
        });
    }

    isFieldInvalid(fieldName: string) {
        return this.f.get(fieldName)!.invalid && (this.f.get(fieldName)!.dirty || this.f.get(fieldName)!.touched);
    }

    isOccurrenceFieldInvalid(index: number, fieldName: string) {
        const occurrence = this.eventOccurrencesFormArray.at(index);
        return occurrence.get(fieldName)!.invalid && (occurrence.get(fieldName)!.dirty || occurrence.get(fieldName)!.touched);
    }

    isFieldError(fieldName: string, errorName: string) {
        const field = this.f.get(fieldName)!;
        return field.hasError(errorName);
    }

    isOccurrenceFieldError(index: number, fieldName: string, errorName: string) {
        const occurrence = this.eventOccurrencesFormArray.at(index);
        const field = occurrence.get(fieldName)!;
        return field.hasError(errorName);
    }

    get genresFormArray(): FormArray {
        return this.f.get('genres') as FormArray;
    }

    get regionsFormArray(): FormArray {
        return this.f.get('regions') as FormArray;
    }

    get eventLanguagesFormArray(): FormArray {
        return this.f.get('eventLanguages') as FormArray;
    }

    get eventOccurrencesFormArray(): FormArray {
        return this.f.get('occurrences') as FormArray;
    }

    private loadStaticData() {
        this.staticData.getGenres().subscribe(genres => {
            if (!genres) {
                this.genres = [];
                return;
            }

            this.genres = genres;
            this.initForm();
        });

        this.staticData.getRegions().subscribe(regions => {
            if (!regions) {
                this.regions = [];
                return;
            }
            this.regions = regions;
            this.initForm();
        });

        this.staticData.getEventLanguages().subscribe(languages => {
            if (!languages) {
                this.eventLanguages = [];
                return;
            }

            this.eventLanguages = languages;
            this.initForm();
        });
    }

    private initForm() {
        this.isLoggedIn = this.authService.isLoggedIn();

        if (this.eventToChange) {
            this.images = this.eventToChange.images;
            this.documents = this.eventToChange.documents;
        }

        // When editing an event, apply the FormArray-level validator to ensure at least one future occurrence
        const occurrencesValidators = this.eventToChange ? [atLeastOneFutureOccurrenceValidator(this.datesUtil)] : [];

        this.f = this.fb.group({
            contactEmail: [this.eventToChange ? this.eventToChange.contactEmail : '', [Validators.required, Validators.email]],
            title: [this.eventToChange ? this.eventToChange.title : '', Validators.required],
            description: [this.eventToChange ? this.eventToChange.description : '', [Validators.required, Validators.maxLength(1000)]],
            genres: new FormArray([], minCheckboxValidator(1)),
            regions: new FormArray([], minCheckboxValidator(1)),
            eventLanguages: new FormArray([], minCheckboxValidator(1)),
            onlineOnly: [this.eventToChange ? this.eventToChange.onlineOnly : false],
            location: [this.eventToChange ? this.eventToChange.location : '', Validators.required],
            address: [this.eventToChange ? this.eventToChange.address : '', Validators.required],
            organiser: [this.eventToChange ? this.eventToChange.organiser : ''],
            contact: [this.eventToChange ? this.eventToChange.contact : ''],
            link: [this.eventToChange ? this.eventToChange.link : '', Validators.pattern(regexUrl)],
            pricing: [this.eventToChange ? this.eventToChange.pricing : ''],
            acceptTerms: [this.eventToChange ? this.eventToChange.acceptTerms : false, Validators.requiredTrue],
            occurrences: new FormArray([], occurrencesValidators),
        });
        this.addOccurrences();

        this.genres.forEach(() => {
            this.genresFormArray.push(new FormControl(false));
        });
        this.reloadSelectedGenres();

        this.regions.forEach(() => {
            this.regionsFormArray.push(new FormControl(false));
        });
        this.reloadSelectedRegions();

        this.eventLanguages.forEach(() => {
            this.eventLanguagesFormArray.push(new FormControl(false));
        });
        this.reloadSelectedEventLanguages();

        if (this.isLoggedIn) {
            this.f.get('contactEmail')!.disable();
        }

        this.f.get('onlineOnly')!.valueChanges.subscribe(val => {
            this.setOnlyOnlineFields(val);
        });
        this.setOnlyOnlineFields(this.f.get('onlineOnly')!.value);
    }

    addOccurrences() {
        if (this.eventToChange) {
            // When editing, allow past dates for individual occurrences
            // The FormArray-level validator ensures at least one occurrence is in the future
            this.eventToChange.occurrences.forEach((occurrence, idx) => {
                const o = this.fb.group({
                    date: [dayjs(occurrence.date, 'D-M-YYYY').format('YYYY-MM-DD'), [Validators.required, dateValidator(this.datesUtil, true)]],
                    start: [occurrence.start, Validators.required],
                    end: [occurrence.end],
                    isAllDay: [occurrence.isAllDay],
                    isCancelled: [occurrence.isCancelled],
                    occurrenceUid: [occurrence.occurrenceUid],
                });
                this.eventOccurrencesFormArray.push(o);
                this.setAllDayFields(idx);
            });
        } else {
            this.addNewOccurrence();
        }
    }

    addNewOccurrence() {
        const o = this.fb.group({
            date: ['', [Validators.required, dateValidator(this.datesUtil)]],
            start: ['', Validators.required],
            end: [''],
            isAllDay: [false],
            isCancelled: [false],
        });
        this.eventOccurrencesFormArray.push(o);
    }

    removeOccurrence(occurrenceIndex: number): void {
        this.eventOccurrencesFormArray.removeAt(occurrenceIndex);
    }

    didToggleAllDay(occurrenceIndex: number): void {
        this.setAllDayFields(occurrenceIndex);
    }

    canSaveAsDraft(): boolean {
        if (!this.isLoggedIn) {
            return false;
        }

        if (this.eventToChange && this.eventToChange.status !== 'DRAFT') {
            return false;
        }

        return true;
    }

    openTerms() {
        this.modalService.open(TermsComponent, { size: 'xl', centered: true });
    }

    get descriptionSize(): string {
        return this.f.get('description')?.value.length + ' / 1000';
    }

    private transformToEventDto(isDraft: boolean): EventDto {
        let newState: PublicationTypes = 'DRAFT';
        if (!isDraft) {
            newState = 'IN_REVIEW';
        }

        if (this.eventToChange) {
            if (this.eventToChange.status === 'IN_REVIEW' || this.eventToChange.status === 'REJECTED') {
                newState = 'IN_REVIEW';
            } else if (this.eventToChange.status === 'PUBLISHED' || this.eventToChange.status === 'NEW_MODIFICATION') {
                newState = 'NEW_MODIFICATION';
            }
        }

        const eventDto = this.f.value as EventDto;
        eventDto.status = newState;
        eventDto.genres = this.transformFormArrayToDto('genres', this.genres);
        eventDto.regions = this.transformFormArrayToDto('regions', this.regions);
        eventDto.eventLanguages = this.transformFormArrayToDto('eventLanguages', this.eventLanguages);

        eventDto.occurrences = this.transformOccurrencesToDto(this.eventOccurrencesFormArray.value);
        eventDto.images = this.images;
        eventDto.documents = this.documents;

        return eventDto;
    }

    private transformFormArrayToDto<T>(field: string, data: T[]): T[] {
        const formArray = this.f.get(field) as FormArray;
        const dto: T[] = [];
        formArray.controls.forEach((control, i) => {
            if (control.value) {
                dto.push(data[i]);
            }
        });
        return dto;
    }

    private transformOccurrencesToDto(occurrences: OccurrenceFormValue[]): EventOccurrences[] {
        const dto: EventOccurrences[] = [];
        occurrences.forEach(occurrence => {
            dto.push({
                date: dayjs(occurrence.date).format('DD-MM-YYYY'),
                start: occurrence.start,
                end: occurrence.end,
                isAllDay: occurrence.isAllDay,
                isCancelled: occurrence.isCancelled,
                occurrenceUid: occurrence.occurrenceUid,
            });
        });
        return dto;
    }

    private reloadSelectedGenres() {
        this.genresFormArray.controls.forEach((control, i) => {
            control.setValue(false);
            if (this.eventToChange) {
                if (this.eventToChange.genres.find(genre => genre.id === this.genres[i].id)) {
                    control.setValue(true);
                }
            }
        });
    }

    private reloadSelectedRegions() {
        this.regionsFormArray.controls.forEach((control, i) => {
            control.setValue(false);
            if (this.eventToChange) {
                if (this.eventToChange.regions.find(region => region.id === this.regions[i].id)) {
                    control.setValue(true);
                }
            }
        });
    }

    private reloadSelectedEventLanguages() {
        this.eventLanguagesFormArray.controls.forEach((control, i) => {
            control.setValue(false);
            if (this.eventToChange) {
                if (this.eventToChange.eventLanguages.find(lang => lang.id === this.eventLanguages[i].id)) {
                    control.setValue(true);
                }
            }
        });
    }

    private setOnlyOnlineFields(value: boolean): void {
        if (value) {
            this.f.get('location')!.disable();
            this.f.get('address')!.disable();
        } else {
            this.f.get('location')!.enable();
            this.f.get('address')!.enable();
        }
    }

    private setAllDayFields(occurrenceIndex: number): void {
        const occurrence = this.eventOccurrencesFormArray.at(occurrenceIndex);
        if (occurrence.get('isAllDay')!.value) {
            occurrence.get('start')!.disable();
            occurrence.get('end')!.disable();
        } else {
            occurrence.get('start')!.enable();
            occurrence.get('end')!.enable();
        }
    }

    private scrollToFirstInvalidControl() {
        const firstInvalidControl: HTMLElement = this.el.nativeElement.querySelector(
            'form .ng-invalid',
        );

        window.scroll({
            top: this.getTopOffset(firstInvalidControl),
            left: 0,
            behavior: 'smooth',
        });

        // focus field after scroll
        // https://medium.com/javascript-everyday/how-to-scroll-to-first-invalid-control-once-a-form-has-been-submitted-eb47d9fbc6e
        fromEvent(window, 'scroll')
            .pipe(
                debounceTime(100),
                take(1),
            )
            .subscribe(() => firstInvalidControl.focus());
    }

    private getTopOffset(controlEl: HTMLElement): number {
        const labelOffset = 50;
        return controlEl.getBoundingClientRect().top + window.scrollY - labelOffset;
    }
}
