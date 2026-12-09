import { Component, ChangeDetectionStrategy, inject, viewChild, input } from '@angular/core';
import { EventsService } from '../../../shared/services/events.service';
import { EventDto } from '../../../shared/data/event';
import { DeviceDetectorService } from 'ngx-device-detector';
import { NgbTooltip, NgbCarousel, NgbSlide } from '@ng-bootstrap/ng-bootstrap';
import { Platform } from '@angular/cdk/platform';
import { LinkyPipe } from '../../../shared/pipes/linky.pipe';
import { ShortDomainPipe } from '../../../shared/pipes/short-domain.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { absolutePageUrl } from '../../../shared/data/page-title';

@Component({
    selector: 'app-event-details',
    templateUrl: './event-details.component.html',
    styleUrls: ['./event-details.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgbCarousel, NgbSlide, NgbTooltip, LinkyPipe, ShortDomainPipe, TranslatePipe]
})
export class EventDetailsComponent {
    private eventsService = inject(EventsService);
    private detectorService = inject(DeviceDetectorService);
    private platform = inject(Platform);
    private router = inject(Router);

    readonly event = input<EventDto>();

    readonly copiedLinkTooltip = viewChild<NgbTooltip>('copiedLinkTooltip');

    getImgUrl(imageUrl: string) {
        return imageUrl + '?width=1200&auto_optimize=medium';
    }

    getAddressString(input: string): string {
        input = input.replace(/\n/g, ",");

        if (this.detectorService.isDesktop()) {
            return 'https://www.google.com/maps/search/?api=1&query=' + encodeURI(input);
        }

        if (this.platform.IOS) {
            return 'maps://?q=' + encodeURI(input);
        }
        return 'geo://?q=' + encodeURI(input);
    }

    downloadIcs(uid: string) {
        const eventId = this.event()?.id;
        if (!eventId) {
            return;
        }
        this.eventsService.getEventIcs(eventId, uid).subscribe((data: string) => {
            const element = document.createElement('a')
            element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(data))
            element.setAttribute('download', 'termin.ics')
            element.setAttribute('target', '_blank')
            element.style.display = 'none'
            element.click()
        });
    }

    completeUrl(url: string) {
        if (!/^https?:\/\//i.test(url)) {
            url = 'http://' + url;
        }
        return url;
    }

    /** Canonical URL of this page for sharing: absolute, without query params (e.g. no iframe=true). */
    private shareUrl(): string {
        return absolutePageUrl(this.router.url, environment.appUrl);
    }

    shareOnFacebook() {
        const url = this.shareUrl();
        const text = this.event()!.title!;
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&t=${encodeURIComponent(text)}`, '_blank');
    }

    shareOnWhatsapp() {
        const url = this.shareUrl();
        const text = this.getEventDescriptionText(url);
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }

    shareViaEmail() {
        const url = this.shareUrl();
        const subject = `[chalender.ch] ${this.event()!.title}`;
        const body = this.getEventDescriptionText(url);
        window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, "_blank");
    }

    copyLink() {
        const url = this.shareUrl();
        navigator.clipboard.writeText(url);
        const copiedLinkTooltip = this.copiedLinkTooltip();
        if (copiedLinkTooltip) {
            copiedLinkTooltip.open();

            setTimeout(() => {
                this.copiedLinkTooltip()?.close();
            }, 3000);
        }
    }

    private getEventDescriptionText(url: string, includeLink = true): string {
        let returnValue = `${this.event()!.title}
${this.event()!.location}
${this.getOccurrencesText()}`;

        if (includeLink) {
            returnValue += `
Detagls datti qua: ${url}`;
        }

        return returnValue;
    }

    private getOccurrencesText(): string {
        let returnValue = "";
        this.event()?.occurrences.forEach(o => {
            let date = "";
            date += o.date + ", ";
            if (o.isAllDay) {
                date += "tuttadi";
            } else {
                date += o.start;
                if (o.end) {
                    date += " - " + o.end;
                }
            }

            if (o.isCancelled) {
                date += " (annullà)"
            }

            returnValue += date + "\n";
        });

        return returnValue;
    }
}
