import { Component, OnDestroy, OnInit, PLATFORM_ID, Renderer2, DOCUMENT, ChangeDetectionStrategy, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { EventDto } from '../../../shared/data/event';
import { EventsService } from '../../../shared/services/events.service';
import { UrlUtil, websiteUrl } from '../../../shared/utils/url.util';
import { isPlatformServer } from '@angular/common';
import dayjs from '../../../shared/utils/dayjs';
import { BackButtonComponent } from '../../../components/back-button/back-button.component';
import { EventDetailsComponent } from '../../../components/events/event-details/event-details.component';
import { TranslatePipe } from '@ngx-translate/core';
import { environment } from '../../../../environments/environment';
import { absolutePageUrl, DEFAULT_PAGE_TITLE, itemPageTitle } from '../../../shared/data/page-title';

@Component({
    selector: 'app-events-details',
    templateUrl: './events-details.component.html',
    styleUrls: ['./events-details.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BackButtonComponent, EventDetailsComponent, TranslatePipe]
})
export class EventsDetailsComponent implements OnInit, OnDestroy {
    private eventsService = inject(EventsService);
    private route = inject(ActivatedRoute);
    private meta = inject(Meta);
    private titleService = inject(Title);
    private router = inject(Router);
    private urlUtil = inject(UrlUtil);
    private renderer2 = inject(Renderer2);
    private _document = inject<Document>(DOCUMENT);
    private platformId = inject(PLATFORM_ID);

    public event?: EventDto;

    public allOccurrencesCancelled = false;

    private eventId?: string;

    constructor() {
        this.route.params.subscribe(params => {
            this.eventId = params['id'];
        });
    }

    ngOnInit() {
        if (!this.eventId) {
            return;
        }

        this.eventsService.getEvent(this.eventId).subscribe((event: EventDto) => {
            this.event = event;

            this.allOccurrencesCancelled = event.occurrences.filter(o => o.isCancelled).length === event.occurrences.length;
            if (this.event) {
                if (this.event.title) {
                    this.titleService.setTitle(itemPageTitle(this.event.title));
                }
                if (isPlatformServer(this.platformId)) {
                    this.setMetaTags();
                }
            }
        }, (error) => {
            if (error.status === 404) {
                console.warn('not found the event with ID: ' + this.eventId);
                this.router.navigate(['/not-found'], {
                    queryParams: { type: 'event' },
                    skipLocationChange: true,
                });
            }
        });

    }

    ngOnDestroy() {
        this.titleService.setTitle(DEFAULT_PAGE_TITLE);
    }

    private setMetaTags() {
        this.meta.addTag({ name: 'title', content: this.urlUtil.truncateString(this.event!.title!, 90) });
        this.meta.updateTag({
            name: 'description',
            content: this.urlUtil.truncateString(this.event!.description!, 300),
        });

        this.meta.addTag({ property: 'og:title', content: this.urlUtil.truncateString(this.event!.title!, 90) });
        this.meta.addTag({
            property: 'og:description',
            content: this.urlUtil.truncateString(this.event!.description!, 300),
        });
        this.meta.addTag({ property: 'og:type', content: 'website' });
        this.meta.addTag({ property: 'og:url', content: absolutePageUrl(this.router.url, environment.appUrl) });
        this.meta.addTag({ name: 'twitter:card', content: 'summary_large_image' });
        this.meta.addTag({ name: 'twitter:title', content: this.urlUtil.truncateString(this.event!.title!, 70) });
        this.meta.addTag({
            name: 'twitter:description',
            content: this.urlUtil.truncateString(this.event!.description!, 200),
        });

        if (this.event!.images?.length > 0) {
            this.meta.addTag({
                property: 'og:image',
                content: this.event!.images[0]!.url + '?width=1200&height=630&crop_gravity=center&auto_optimize=medium',
            });
            this.meta.addTag({
                name: 'twitter:image',
                content: this.event!.images[0]!.url + '?width=1200&height=630&crop_gravity=center&auto_optimize=medium',
            });
        }

        this.addStructuredData();
    }

    private addStructuredData() {
        const onlineOffline = this.event?.onlineOnly ? 'https://schema.org/OnlineEventAttendanceMode' : 'https://schema.org/OfflineEventAttendanceMode';
        const cancelled = this.allOccurrencesCancelled ? 'https://schema.org/EventCancelled' : 'https://schema.org/EventScheduled';
        const images = this.event?.images.map(i => i.url);

        const firstOccurrence = this.event?.occurrences[0];
        if (!firstOccurrence) {
            return;
        }

        const date = dayjs(firstOccurrence.date, 'DD-MM-YYYY');
        let startString: string;
        if (firstOccurrence.isAllDay) {
            startString = date.format('YYYY-MM-DD');
        } else {
            const startTime = dayjs(firstOccurrence.date + ' ' + firstOccurrence.start, 'DD-MM-YYYY HH:mm');
            startString = startTime.format('YYYY-MM-DDTHH:mm');
        }
        let endString = '';
        if (firstOccurrence.end) {
            endString = dayjs(firstOccurrence.date + ' ' + firstOccurrence.end, 'DD-MM-YYYY HH:mm').format('YYYY-MM-DDTHH:mm');
        }

        const organizerUrl = websiteUrl(this.event?.link);

        const data = {
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: this.event?.title ?? '',
            startDate: startString,
            // an empty endDate is invalid, so only add it if there is one
            ...(endString ? { endDate: endString } : {}),
            eventAttendanceMode: onlineOffline,
            eventStatus: cancelled,
            location: {
                '@type': 'Place',
                name: this.event?.location ?? '',
                address: {
                    '@type': 'PostalAddress',
                    name: this.event?.address ?? '',
                },
            },
            image: images,
            description: this.event?.description ?? '',
            organizer: {
                '@type': 'Organization',
                name: this.event?.organiser ?? '',
                // schema.org expects an absolute URL; leave it out instead of sending an empty/invalid one
                ...(organizerUrl ? { url: organizerUrl } : {}),
            },
        };

        const script = this.renderer2.createElement('script');
        script.type = 'application/ld+json';
        // escape '<' so user content can never close the script tag (e.g. "</script>")
        script.text = JSON.stringify(data).replace(/</g, '\\u003c');

        this.renderer2.appendChild(this._document.head, script);
    }
}
